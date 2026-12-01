const { getAdminClient, jsonError } = require("../lib/video-server");

const DEFAULT_REFRESH_SECONDS = 900;
const MAX_ITEMS = 50;
const DEFAULT_BASE = "https://mystocks.africa/api/v1/partner";

function parseAdminAllowlist() {
  return (process.env.VIBR_SUPER_ADMIN_IDS || "")
    .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
}

async function requireSuperAdmin(req, admin) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    const error = new Error("Sign in with your VIBR Super Admin account.");
    error.statusCode = 401;
    throw error;
  }
  const { data, error: authError } = await admin.auth.getUser(token);
  if (authError || !data?.user) {
    const error = new Error("Your session is invalid or has expired. Sign in again.");
    error.statusCode = 401;
    throw error;
  }
  const user = data.user;
  const trustedRole = user.app_metadata?.vibr_role === "super_admin" ||
    user.app_metadata?.role === "super_admin";
  const allowlisted = parseAdminAllowlist().includes(String(user.id).toLowerCase());
  if (!trustedRole && !allowlisted) {
    const error = new Error("This account is not authorised as a VIBR Super Admin.");
    error.statusCode = 403;
    throw error;
  }
  return user;
}

function baseUrl() {
  return String(process.env.MYSTOCKS_BASE_URL || DEFAULT_BASE).replace(/\/+$/, "");
}

function providerKey() {
  return process.env.MYSTOCKS_DATA_KEY || process.env.MYSTOCKS_API_KEY || "";
}

function normalizeItems(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  return raw.slice(0, MAX_ITEMS).map((item, index) => {
    const symbol = String(item?.symbol || "").trim().toUpperCase();
    const label = String(item?.label || "").trim().slice(0, 70);
    const market = String(item?.market || "").trim().toUpperCase().slice(0, 12);
    const id = String(item?.id || ("item-" + index)).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || ("item-" + index);
    if (!/^[A-Z0-9._-]{2,32}$/.test(symbol) || !label || seen.has(symbol)) return null;
    seen.add(symbol);
    return { id, label, symbol, market, enabled: item?.enabled !== false, order: index };
  }).filter(Boolean);
}

async function readSettings(admin) {
  const { data, error } = await admin.from("market_pulse_settings")
    .select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (!data) {
    const missing = new Error("Market Pulse database setup is pending. Apply supabase/migrations/202611280002_vibr_market_pulse.sql.");
    missing.statusCode = 503;
    throw missing;
  }
  return data;
}

function extractRows(payload) {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.quotes)) return payload.quotes;
  if (Array.isArray(payload?.data?.quotes)) return payload.data.quotes;
  return [];
}

function normalizeQuote(row, config) {
  const price = Number(row?.price ?? row?.localPrice ?? row?.close ?? row?.usdPrice);
  if (!Number.isFinite(price) || price <= 0) return null;
  let changePct = null;
  if (row?.changePct !== undefined && row?.changePct !== null && Number.isFinite(Number(row.changePct))) {
    changePct = Number(row.changePct) * 100;
  } else if (row?.changePercent !== undefined && row?.changePercent !== null && Number.isFinite(Number(row.changePercent))) {
    changePct = Number(row.changePercent);
  } else {
    const previous = Number(row?.previousClose ?? row?.prevClose);
    if (Number.isFinite(previous) && previous > 0) changePct = ((price - previous) / previous) * 100;
  }
  const asOf = row?.asOf || row?.dataQuality?.asOf || row?.sourceUpdatedAt || row?.updatedAt || null;
  const ageSeconds = Number.isFinite(Number(row?.ageSeconds ?? row?.dataQuality?.ageSeconds))
    ? Number(row?.ageSeconds ?? row?.dataQuality?.ageSeconds)
    : (asOf && !Number.isNaN(Date.parse(asOf)) ? Math.max(0, Math.floor((Date.now() - Date.parse(asOf)) / 1000)) : null);
  const stale = row?.stale === true || row?.dataQuality?.stale === true ||
    (ageSeconds !== null && ageSeconds > 1800);
  return {
    symbol: config.symbol,
    label: config.label,
    market: config.market || row?.exchange || "",
    name: row?.name || config.label,
    price,
    currency: row?.currency || row?.localCurrency || "",
    changePct: changePct === null ? null : Number(changePct.toFixed(4)),
    asOf,
    ageSeconds,
    stale,
    delayMode: row?.delayMode || row?.dataQuality?.delayMode || "DELAYED",
    delayMinutes: Number(row?.delayMinutes ?? row?.dataQuality?.delayMinutes ?? 15),
    refreshIntervalSeconds: Number(row?.refreshIntervalSeconds ?? row?.dataQuality?.refreshIntervalSeconds ?? DEFAULT_REFRESH_SECONDS)
  };
}

async function fetchQuotes(items) {
  const key = providerKey();
  if (!key) {
    const error = new Error("Market data provider is not connected. Add MYSTOCKS_DATA_KEY to the Vercel server environment.");
    error.statusCode = 503;
    throw error;
  }
  const symbols = items.map(item => item.symbol);
  if (!symbols.length) return { quotes: [], notFound: [], providerUpdatedAt: new Date().toISOString() };

  const endpoint = baseUrl() + "/market/quotes?symbols=" + encodeURIComponent(symbols.join(","));
  const response = await fetch(endpoint, {
    method: "GET",
    headers: { Authorization: "Bearer " + key, Accept: "application/json" },
    signal: AbortSignal.timeout(15000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerMessage = payload?.error?.message || payload?.message || payload?.error || "Market data provider returned HTTP " + response.status;
    const error = new Error(String(providerMessage).slice(0, 240));
    error.statusCode = response.status === 401 || response.status === 403 ? 503 : (response.status === 429 ? 429 : 502);
    throw error;
  }
  if (payload?.error) {
    const error = new Error(String(payload.error.message || payload.error).slice(0, 240));
    error.statusCode = 502;
    throw error;
  }

  const rows = extractRows(payload);
  const bySymbol = new Map(rows.map(row => [String(row.symbol || "").toUpperCase(), row]));
  const quotes = items.map(item => {
    const row = bySymbol.get(item.symbol);
    return row ? normalizeQuote(row, item) : null;
  }).filter(Boolean);
  const notFound = Array.isArray(payload?.not_found)
    ? payload.not_found.map(value => typeof value === "string" ? value : value?.symbol).filter(Boolean)
    : items.filter(item => !bySymbol.has(item.symbol)).map(item => item.symbol);
  return {
    quotes,
    notFound,
    providerUpdatedAt: payload?.meta?.timestamp || new Date().toISOString(),
    marketDataPolicy: payload?.meta?.marketDataPolicy || payload?.marketDataPolicy || {
      realtime: false,
      delayMinutes: 15,
      refreshIntervalSeconds: DEFAULT_REFRESH_SECONDS
    }
  };
}

function isFresh(settings) {
  if (!settings.cached_at || !Array.isArray(settings.cached_quotes)) return false;
  const age = Date.now() - Date.parse(settings.cached_at);
  const interval = Math.max(DEFAULT_REFRESH_SECONDS, Number(settings.refresh_interval_seconds) || DEFAULT_REFRESH_SECONDS);
  return Number.isFinite(age) && age >= 0 && age < interval * 1000;
}

async function saveCache(admin, settings, result, errorMessage = null) {
  const now = new Date().toISOString();
  const { error } = await admin.from("market_pulse_settings").update({
    cached_quotes: result.quotes || settings.cached_quotes || [],
    cached_at: now,
    last_synced_at: now,
    last_sync_error: errorMessage,
    not_found_symbols: result.notFound || [],
    updated_at: now
  }).eq("id", 1);
  if (error) throw error;
  return { ...settings, cached_quotes: result.quotes || [], cached_at: now, last_synced_at: now, last_sync_error: errorMessage, not_found_symbols: result.notFound || [] };
}

async function refreshQuotes(admin, settings) {
  const items = normalizeItems(settings.items).filter(item => item.enabled);
  const result = await fetchQuotes(items);
  const updated = await saveCache(admin, settings, result);
  return { settings: updated, result };
}

function publicSettings(settings, providerConfigured) {
  return {
    enabled: !!settings.enabled,
    title: settings.title || "MARKET PULSE",
    subtitle: settings.subtitle || "AFRICAN MARKETS",
    refreshIntervalSeconds: Math.max(DEFAULT_REFRESH_SECONDS, Number(settings.refresh_interval_seconds) || DEFAULT_REFRESH_SECONDS),
    items: normalizeItems(settings.items),
    tickerCategories: Array.isArray(settings.ticker_categories) ? settings.ticker_categories : ["markets","projects","discussions","votes","connections","collaborations","bounties","challenges","builders","news"],
    tickerMaxItems: Math.max(12, Math.min(50, Number(settings.ticker_max_items) || 32)),
    tickerRotationSeconds: Math.max(10, Math.min(120, Number(settings.ticker_rotation_seconds) || 24)),
    tickerRandomize: settings.ticker_randomize !== false,
    provider: "MyStocks Africa",
    providerConfigured,
    quotes: Array.isArray(settings.cached_quotes) ? settings.cached_quotes : [],
    cachedAt: settings.cached_at || null,
    lastSyncedAt: settings.last_synced_at || null,
    lastSyncError: settings.last_sync_error || null,
    notFoundSymbols: settings.not_found_symbols || [],
    attribution: "Market data provided by MyStocks Africa",
    delayMinutes: 15
  };
}

async function rowsOrThrow(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

function shortName(profile) {
  const full = String(profile?.full_name || profile?.username || "A VIBR builder").trim();
  const parts = full.split(/\s+/);
  return parts.length > 1 ? parts[0] + " " + parts[1].charAt(0) + "." : parts[0];
}

function makeActivity(category, id, label, title, detail, createdAt, page) {
  return {
    id: String(category) + ":" + String(id),
    type: category,
    category: String(label || category).toUpperCase(),
    title: String(title || "").slice(0, 110),
    detail: String(detail || "").slice(0, 95),
    createdAt: createdAt || null,
    page: page || null
  };
}

async function buildTickerItems(admin, settings) {
  const selected = new Set(Array.isArray(settings.ticker_categories)
    ? settings.ticker_categories
    : ["markets","projects","discussions","votes","connections","collaborations","bounties","challenges","builders","news"]);
  const result = [];
  const add = (category, item) => { if (selected.has(category)) result.push(item); };

  if (selected.has("markets")) {
    (Array.isArray(settings.cached_quotes) ? settings.cached_quotes : []).forEach(quote => {
      result.push({
        id: "market:" + quote.symbol,
        type: "market",
        category: quote.market || "MARKET",
        label: quote.label || quote.symbol,
        title: quote.label || quote.symbol,
        symbol: quote.symbol,
        price: quote.price,
        currency: quote.currency || "",
        changePct: quote.changePct,
        stale: !!quote.stale,
        asOf: quote.asOf || null,
        delayMinutes: Number(quote.delayMinutes || 15),
        detail: quote.market || "African equities"
      });
    });
  }

  const [posts, bounties, collabs, challenges, builders, comments, votes, follows, news] = await Promise.all([
    selected.has("projects") || selected.has("discussions") || selected.has("votes")
      ? rowsOrThrow(admin.from("posts").select("id,title,created_at,author_id").order("created_at",{ascending:false}).limit(14))
      : Promise.resolve([]),
    selected.has("bounties")
      ? rowsOrThrow(admin.from("bounties").select("id,title,created_at,amount,status").eq("status","open").order("created_at",{ascending:false}).limit(8))
      : Promise.resolve([]),
    selected.has("collaborations")
      ? rowsOrThrow(admin.from("collabs").select("id,project,created_at,status,roles").eq("status","open").order("created_at",{ascending:false}).limit(8))
      : Promise.resolve([]),
    selected.has("challenges")
      ? rowsOrThrow(admin.from("challenges").select("id,title,created_at,status,deadline,prize").in("status",["open","judging"]).order("created_at",{ascending:false}).limit(8))
      : Promise.resolve([]),
    selected.has("builders")
      ? rowsOrThrow(admin.from("profiles").select("id,username,full_name,country,created_at,role").eq("role","builder").order("created_at",{ascending:false}).limit(8))
      : Promise.resolve([]),
    selected.has("discussions")
      ? rowsOrThrow(admin.from("comments").select("id,post_id,created_at").order("created_at",{ascending:false}).limit(12))
      : Promise.resolve([]),
    selected.has("votes")
      ? rowsOrThrow(admin.from("votes").select("id,post_id,created_at").order("created_at",{ascending:false}).limit(12))
      : Promise.resolve([]),
    selected.has("connections")
      ? rowsOrThrow(admin.from("follows").select("id,created_at").order("created_at",{ascending:false}).limit(8))
      : Promise.resolve([]),
    selected.has("news")
      ? admin.from("news_articles").select("id,title,category,published_at,source_name").eq("status","published").order("published_at",{ascending:false}).limit(8)
          .then(({data,error}) => error ? [] : (data || []))
      : Promise.resolve([])
  ]);

  const authorIds = [...new Set(posts.map(post => post.author_id).filter(Boolean))];
  const authors = authorIds.length
    ? await rowsOrThrow(admin.from("profiles").select("id,username,full_name,country").in("id",authorIds))
    : [];
  const authorById = new Map(authors.map(person => [String(person.id),person]));
  const postById = new Map(posts.map(post => [String(post.id), post]));
  posts.forEach(post => {
    const author = shortName(authorById.get(String(post.author_id)));
    add("projects", makeActivity("projects",post.id,"BUILD",post.title || "A new project was shared", "Shared by " + author,post.created_at,"feed"));
  });
  comments.forEach(comment => {
    const post = postById.get(String(comment.post_id));
    if (post) add("discussions", makeActivity("discussions",comment.id,"DISCUSSION","New reply on " + post.title,"A conversation is active in the community",comment.created_at,"community"));
  });
  votes.forEach(vote => {
    const post = postById.get(String(vote.post_id));
    if (post) add("votes", makeActivity("votes",vote.id,"PROJECT ACTIVITY","A builder supported " + post.title,"New project interaction on VIBR",vote.created_at,"feed"));
  });
  follows.forEach(follow => {
    add("connections",makeActivity("connections",follow.id,"NETWORK","A new builder connection was made","The VIBR network is growing",follow.created_at,"leaderboard"));
  });
  bounties.forEach(item => {
    add("bounties",makeActivity("bounties",item.id,"OPPORTUNITY",item.title,"New paid opportunity · Applications open",item.created_at,"bounties"));
  });
  collabs.forEach(item => {
    add("collaborations",makeActivity("collaborations",item.id,"COLLAB",item.project || "A new collaboration","Looking for teammates · "+(item.roles||[]).slice(0,2).join(" / "),item.created_at,"collabs"));
  });
  challenges.forEach(item => {
    add("challenges",makeActivity("challenges",item.id,"CHALLENGE",item.title,"Build, compete and submit before the deadline",item.created_at,"hackathons"));
  });
  builders.forEach(person => {
    const location = String(person.country || "").trim();
    add("builders",makeActivity("builders",person.id,"NEW BUILDER",shortName(person)+" joined VIBR",location || "A new builder in the network",person.created_at,"leaderboard"));
  });
  news.forEach(article => {
    add("news",makeActivity("news",article.id,"VIBR NEWS",article.title,article.category || article.source_name || "From the VIBR newsroom",article.published_at,"news"));
  });

  return result
    .sort((a,b) => new Date(b.asOf || b.createdAt || 0).getTime() - new Date(a.asOf || a.createdAt || 0).getTime())
    .slice(0,Math.max(12,Math.min(50,Number(settings.ticker_max_items)||32)));
}

module.exports = async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  const cronSecret = process.env.CRON_SECRET || "";
  const isCron = req.query?.cron === "1";
  const cronAuthorized = isCron && cronSecret && req.headers.authorization === "Bearer " + cronSecret;

  try {
    const admin = getAdminClient();
    if (req.method === "GET" && isCron) {
      res.setHeader("Cache-Control", "no-store");
      if (!cronAuthorized) return res.status(401).json({ error: "Scheduled Market Pulse refresh is not authorised." });
      const settings = await readSettings(admin);
      if (!settings.enabled) return res.status(200).json({ ok: true, skipped: "Market Pulse is disabled." });
      const refreshed = await refreshQuotes(admin, settings);
      return res.status(200).json({ ok: true, quoteCount: refreshed.result.quotes.length, notFound: refreshed.result.notFound });
    }

    if (req.method === "GET" && req.query?.scope === "admin") {
      await requireSuperAdmin(req, admin);
      res.setHeader("Cache-Control", "no-store");
      const settings = await readSettings(admin);
      return res.status(200).json({
        settings: publicSettings(settings, !!providerKey()),
        provider: {
          name: "MyStocks Africa",
          baseUrl: baseUrl(),
          configured: !!providerKey(),
          requiredEnvironmentVariable: "MYSTOCKS_DATA_KEY",
          defaultRefreshSeconds: DEFAULT_REFRESH_SECONDS,
          maxSymbolsPerBatch: 50,
          delayMinutes: 15
        }
      });
    }

    if (req.method === "GET") {
      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
      let settings;
      try {
        settings = await readSettings(admin);
      } catch (settingsError) {
        return res.status(200).json({ enabled: false, tickerItems: [], live: false });
      }
      if (settings.enabled && normalizeItems(settings.items).some(item => item.enabled) && !isFresh(settings) && providerKey()) {
        try {
          const refreshed = await refreshQuotes(admin, settings);
          settings = refreshed.settings;
        } catch (error) {
          // Keep the previous valid cache visible, and record the provider issue.
          const { error: saveError } = await admin.from("market_pulse_settings")
            .update({ last_sync_error: String(error.message || error).slice(0, 240), last_synced_at: new Date().toISOString() })
            .eq("id", 1);
          if (saveError) throw saveError;
          settings.last_sync_error = String(error.message || error).slice(0, 240);
        }
      }
      const publicData = publicSettings(settings, !!providerKey());
      const tickerItems = settings.enabled ? await buildTickerItems(admin, settings) : [];
      return res.status(200).json({ ...publicData, tickerItems });
    }

    if (req.method === "POST") {
      res.setHeader("Cache-Control", "no-store");
      await requireSuperAdmin(req, admin);
      const action = String(req.body?.action || "");
      if (action === "save-settings") {
        const input = req.body?.settings || {};
        const items = normalizeItems(input.items);
        if (!items.length) return res.status(400).json({ error: "Add at least one valid market symbol before saving." });
        if (items.length > MAX_ITEMS) return res.status(400).json({ error: "Market Pulse supports up to 50 symbols." });
        const title = String(input.title || "MARKET PULSE").trim().slice(0, 40) || "MARKET PULSE";
        const subtitle = String(input.subtitle || "AFRICAN MARKETS").trim().slice(0, 90);
        const refreshInterval = Math.max(DEFAULT_REFRESH_SECONDS, Math.min(3600, Number(input.refreshIntervalSeconds) || DEFAULT_REFRESH_SECONDS));
        const { data, error } = await admin.from("market_pulse_settings").update({
          enabled: input.enabled === true,
          title,
          subtitle,
          refresh_interval_seconds: refreshInterval,
          items,
          ticker_categories: Array.isArray(input.tickerCategories)
            ? input.tickerCategories.filter(value => ["markets","projects","discussions","votes","connections","collaborations","bounties","challenges","builders","news"].includes(value))
            : ["markets","projects","discussions","votes","connections","collaborations","bounties","challenges","builders","news"],
          ticker_max_items: Math.max(12,Math.min(50,Number(input.tickerMaxItems)||32)),
          ticker_rotation_seconds: Math.max(10,Math.min(120,Number(input.tickerRotationSeconds)||24)),
          ticker_randomize: input.tickerRandomize !== false,
          updated_at: new Date().toISOString()
        }).eq("id", 1).select("*").single();
        if (error) throw error;
        return res.status(200).json({ settings: publicSettings(data, !!providerKey()) });
      }

      if (action === "refresh-now") {
        const settings = await readSettings(admin);
        const refreshed = await refreshQuotes(admin, settings);
        return res.status(200).json({
          ok: true,
          quoteCount: refreshed.result.quotes.length,
          notFound: refreshed.result.notFound,
          settings: publicSettings(refreshed.settings, true)
        });
      }
      return res.status(400).json({ error: "Unknown Market Pulse action." });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    const publicRead = req.method === "GET" && req.query?.cron !== "1" && req.query?.scope !== "admin";
    if (publicRead) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({ enabled: false, tickerItems: [], live: false });
    }
    if (error?.code === "42P01" || /market_pulse_settings/i.test(error?.message || "")) {
      return res.status(503).json({ error: "Market Pulse database setup is pending. Apply supabase/migrations/202611280002_vibr_market_pulse.sql first." });
    }
    jsonError(res, error);
  }
};
