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
      res.setHeader("Cache-Control", "public, s-maxage=120, stale-while-revalidate=300");
      let settings = await readSettings(admin);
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
      return res.status(200).json(publicSettings(settings, !!providerKey()));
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
    if (error?.code === "42P01" || /market_pulse_settings/i.test(error?.message || "")) {
      return res.status(503).json({ error: "Market Pulse database setup is pending. Apply supabase/migrations/202611280002_vibr_market_pulse.sql first." });
    }
    jsonError(res, error);
  }
};
