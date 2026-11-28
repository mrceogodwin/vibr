const { getAdminClient, jsonError } = require("../lib/video-server");

const SOURCES = [
  { id: "techcabal", name: "TechCabal", url: "https://techcabal.com/feed/", category: "Africa & Startups" },
  { id: "bbc-tech", name: "BBC News · Technology", url: "https://feeds.bbci.co.uk/news/technology/rss.xml", category: "Technology" },
  { id: "bbc-business", name: "BBC News · Business", url: "https://feeds.bbci.co.uk/news/business/rss.xml", category: "Business" },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/feed/", category: "Technology" },
  { id: "mit-ai", name: "MIT Technology Review · AI", url: "https://www.technologyreview.com/topic/artificial-intelligence/feed/", category: "AI" },
  { id: "verge-ai", name: "The Verge · AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", category: "AI" },
  { id: "bloomberg-tech", name: "Bloomberg · Technology", url: "https://www.bloomberg.com/feeds/technology/news.rss", category: "Business & Technology" },
  { id: "business-insider-africa", name: "Business Insider Africa", url: "https://africa.businessinsider.com/rss", category: "Africa & Business" },
  { id: "africanews-business", name: "Africanews · Business", url: "https://www.africanews.com/feed/rss?themes=business", category: "Africa & Business" }
];

const TOPICS = ["AI", "Technology", "Business", "Startups", "Funding", "Africa", "Fintech", "Science"];

function decodeEntities(value) {
  return String(value || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function textContent(value) {
  return decodeEntities(String(value || "").replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function readTag(block, tag) {
  const match = block.match(new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + tag + ">", "i"));
  return match ? match[1] : "";
}

function readLink(block) {
  const standard = readTag(block, "link");
  if (standard) return textContent(standard);
  const atom = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
  return atom ? decodeEntities(atom[1]).trim() : "";
}

function readImage(block) {
  const media = block.match(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*url=["']([^"']+)["'][^>]*>/i);
  if (media) return decodeEntities(media[1]).trim();
  const htmlImage = block.match(/<img\b[^>]*src=["']([^"']+)["'][^>]*>/i);
  return htmlImage ? decodeEntities(htmlImage[1]).trim() : "";
}

function safeHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function canonicalize(value) {
  const safe = safeHttpUrl(value);
  if (!safe) return "";
  const url = new URL(safe);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) url.searchParams.delete(key);
  }
  return url.toString();
}

function categoryAndTags(title, summary, fallback) {
  const text = (title + " " + summary).toLowerCase();
  const tags = [];
  const add = (tag, pattern) => { if (pattern.test(text) && !tags.includes(tag)) tags.push(tag); };
  add("AI", /\b(ai|artificial intelligence|machine learning|llm|large language model|generative ai|neural network|robotics)\b/i);
  add("Startups", /\b(startup|founder|venture|entrepreneur|scale-up|accelerator)\b/i);
  add("Funding", /\b(fundrais|funding|raises?|investment|investor|series [a-f]|seed round|valuation|acquisition|ipo)\b/i);
  add("Fintech", /\b(fintech|payments?|banking|mobile money|stablecoin|remittance|digital lender)\b/i);
  add("Technology", /\b(technology|software|developer|cloud|cybersecurity|semiconductor|chip|data centre|internet|platform|app|open source)\b/i);
  add("Business", /\b(business|economy|market|trade|company|corporate|revenue|industry|commerce)\b/i);
  add("Science", /\b(science|research|climate|energy|biotech|space|medical|healthcare)\b/i);
  add("Africa", /\b(africa|african|nigeria|kenya|ghana|south africa|egypt|senegal|rwanda|ethiopia|lagos|nairobi|accra)\b/i);

  let category = fallback || "Technology";
  if (tags.includes("AI")) category = "AI";
  else if (tags.includes("Fintech")) category = "Fintech";
  else if (tags.includes("Africa") && (tags.includes("Startups") || tags.includes("Funding"))) category = "Africa & Startups";
  else if (tags.includes("Business")) category = "Business";
  else if (tags.includes("Science")) category = "Science";
  else if (tags.includes("Technology")) category = "Technology";
  if (!tags.length) tags.push(category);
  if (/africa/i.test(category) && !tags.includes("Africa")) tags.push("Africa");
  if (/business/i.test(category) && !tags.includes("Business")) tags.push("Business");
  if (/technology/i.test(category) && !tags.includes("Technology")) tags.push("Technology");
  if (/startup/i.test(category) && !tags.includes("Startups")) tags.push("Startups");
  if (/ai/i.test(category) && !tags.includes("AI")) tags.push("AI");
  return { category, tags: tags.slice(0, 4) };
}

function parseFeed(xml, source) {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/(item|entry)>/gi) || [];
  const records = [];
  for (const block of blocks) {
    const title = textContent(readTag(block, "title"));
    const link = canonicalize(readLink(block));
    if (!title || !link) continue;
    const description = readTag(block, "description") || readTag(block, "summary") || readTag(block, "content:encoded") || readTag(block, "content");
    const summary = textContent(description).slice(0, 360);
    const publishedValue = textContent(readTag(block, "pubDate") || readTag(block, "published") || readTag(block, "updated") || readTag(block, "dc:date"));
    const parsedDate = publishedValue ? new Date(publishedValue) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();
    const imageUrl = safeHttpUrl(readImage(block));
    const { category, tags } = categoryAndTags(title, summary, source.category);
    const recencyDays = Math.max(0, (Date.now() - new Date(publishedAt).getTime()) / 86400000);
    if (recencyDays > 14) continue;
    records.push({
      source_id: source.id,
      source_name: source.name,
      canonical_url: link,
      origin_type: "external",
      title: title.slice(0, 280),
      summary: summary || null,
      category,
      tags,
      image_url: imageUrl || null,
      published_at: publishedAt,
      fetched_at: new Date().toISOString()
    });
  }
  return records;
}

function relevanceScore(item) {
  const text = (item.title + " " + (item.summary || "")).toLowerCase();
  let score = 0;
  if (/fundrais|raises?|funding|series [a-f]|seed round|acquisition|ipo/.test(text)) score += 4;
  if (/artificial intelligence|\bai\b|machine learning|llm|robotics/.test(text)) score += 4;
  if (/africa|african|nigeria|kenya|ghana|lagos|nairobi|accra/.test(text)) score += 4;
  if (/startup|founder|venture|fintech|payments|developer|open source|cloud|climate tech/.test(text)) score += 2;
  if (/breakthrough|launches|launch|unveils|first-of-its-kind|milestone|record/.test(text)) score += 2;
  return score;
}

async function fetchSource(source) {
  const response = await fetch(source.url, {
    headers: { "User-Agent": "VIBR-NewsBot/1.0 (+https://vibr.africa)", "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml, */*" },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error(source.id + " returned HTTP " + response.status);
  const xml = await response.text();
  if (!xml || xml.length > 4 * 1024 * 1024) throw new Error(source.id + " returned an empty or oversized feed");
  return parseFeed(xml, source);
}

async function readSettings(admin) {
  const { data, error } = await admin.from("news_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data || { id: 1, auto_publish: false, topics: TOPICS, max_items_per_run: 30 };
}

function parseAllowlist() {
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
  const trustedRole = user.app_metadata?.vibr_role === "super_admin" || user.app_metadata?.role === "super_admin";
  const allowlisted = parseAllowlist().includes(String(user.id).toLowerCase());
  if (!trustedRole && !allowlisted) {
    const error = new Error("This account is not authorised as a VIBR Super Admin. Add its Supabase Auth user ID to VIBR_SUPER_ADMIN_IDS in Vercel, or assign a trusted super_admin app_metadata claim.");
    error.statusCode = 403;
    throw error;
  }
  return user;
}

async function syncNews(admin) {
  const settings = await readSettings(admin);
  const results = await Promise.allSettled(SOURCES.map(fetchSource));
  const sourceErrors = results
    .map((result, index) => result.status === "rejected" ? { source: SOURCES[index].name, error: String(result.reason?.message || result.reason).slice(0, 180) } : null)
    .filter(Boolean);
  const candidates = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
  const unique = new Map();
  for (const item of candidates) {
    if (!unique.has(item.canonical_url)) unique.set(item.canonical_url, item);
  }
  const maxItems = Math.max(5, Math.min(60, Number(settings.max_items_per_run) || 30));
  const curated = [...unique.values()]
    .filter(item => {
      const allowed = new Set(settings.topics || TOPICS);
      return item.tags.some(tag => allowed.has(tag)) || allowed.has(item.category);
    })
    .sort((a, b) => relevanceScore(b) - relevanceScore(a) || new Date(b.published_at) - new Date(a.published_at))
    .slice(0, maxItems)
    .map(item => ({ ...item, status: settings.auto_publish ? "published" : "pending" }));

  if (curated.length) {
    const { error } = await admin.from("news_articles").upsert(curated, {
      onConflict: "canonical_url",
      ignoreDuplicates: true
    });
    if (error) throw error;
  }

  return {
    fetched: candidates.length,
    unique: unique.size,
    shortlisted: curated.length,
    mode: settings.auto_publish ? "auto-publish" : "review-queue",
    sourceErrors
  };
}

module.exports = async function handler(req, res) {
  const cronSecret = process.env.CRON_SECRET || "";
  const authHeader = req.headers.authorization || "";
  const cronRequest = Boolean(cronSecret) && authHeader === "Bearer " + cronSecret;
  res.setHeader("X-Content-Type-Options", "nosniff");

  try {
    const admin = getAdminClient();

    if (req.method === "GET" && cronRequest) {
      res.setHeader("Cache-Control", "no-store");
      const result = await syncNews(admin);
      return res.status(200).json({ ok: true, ...result });
    }

    if (req.method === "GET") {
      if (req.query?.scope === "verify") {
        const user = await requireSuperAdmin(req, admin);
        res.setHeader("Cache-Control", "no-store");
        return res.status(200).json({ authorized: true, userId: user.id });
      }

      if (req.query?.scope === "admin") {
        await requireSuperAdmin(req, admin);
        res.setHeader("Cache-Control", "no-store");
        const [settings, articlesResult] = await Promise.all([
          readSettings(admin),
          admin.from("news_articles")
            .select("id,source_id,source_name,canonical_url,origin_type,title,summary,category,tags,published_at,status,created_at")
            .order("created_at", { ascending: false })
            .limit(40)
        ]);
        if (articlesResult.error) throw articlesResult.error;
        return res.status(200).json({
          settings,
          articles: articlesResult.data || [],
          sources: SOURCES.map(({ id, name, category }) => ({ id, name, category })),
          topicOptions: TOPICS
        });
      }

      res.setHeader("Cache-Control", "public, s-maxage=180, stale-while-revalidate=300");
      const limit = Math.max(1, Math.min(12, Number(req.query?.limit) || 6));
      const { data, error } = await admin.from("news_articles")
        .select("id,source_name,canonical_url,origin_type,title,summary,category,tags,image_url,published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(limit);
      if (error) {
        if (error.code === "42P01" || /news_articles/i.test(error.message || "")) {
          return res.status(200).json({ articles: [], setupRequired: true });
        }
        throw error;
      }
      return res.status(200).json({ articles: data || [] });
    }

    if (req.method === "POST") {
      res.setHeader("Cache-Control", "no-store");
      await requireSuperAdmin(req, admin);
      const action = String(req.body?.action || "");

      if (action === "sync") {
        const result = await syncNews(admin);
        return res.status(200).json({ ok: true, ...result });
      }

      if (action === "create-editorial") {
        const title = String(req.body?.title || "").trim().slice(0, 280);
        const summary = String(req.body?.summary || "").trim().slice(0, 1200);
        const category = String(req.body?.category || "VIBR Update").trim().slice(0, 60);
        if (title.length < 8 || summary.length < 30) {
          return res.status(400).json({ error: "Add a headline (at least 8 characters) and an update summary (at least 30 characters)." });
        }
        const { data, error } = await admin.from("news_articles")
          .insert({
            source_id: "vibr-editorial",
            source_name: "VIBR Newsroom",
            canonical_url: null,
            origin_type: "vibr",
            title,
            summary,
            category,
            tags: ["Africa", "Technology"],
            status: "published",
            published_at: new Date().toISOString(),
            fetched_at: new Date().toISOString()
          })
          .select("id,title,summary,category,origin_type,published_at")
          .single();
        if (error) throw error;
        return res.status(201).json({ article: data });
      }

      if (action === "update-settings") {
        const autoPublish = req.body?.auto_publish === true;
        const requestedTopics = Array.isArray(req.body?.topics)
          ? req.body.topics.filter(value => TOPICS.includes(value))
          : TOPICS;
        const topics = requestedTopics.length ? requestedTopics : TOPICS;
        const { data, error } = await admin.from("news_settings")
          .update({ auto_publish: autoPublish, topics, updated_at: new Date().toISOString() })
          .eq("id", 1).select("*").single();
        if (error) throw error;
        return res.status(200).json({ settings: data });
      }

      if (action === "set-status") {
        const id = String(req.body?.id || "");
        const status = req.body?.status;
        if (!/^[0-9a-f-]{36}$/i.test(id) || !["published", "rejected"].includes(status)) {
          return res.status(400).json({ error: "Choose a valid article and status." });
        }
        const { data, error } = await admin.from("news_articles")
          .update({ status, updated_at: new Date().toISOString() })
          .eq("id", id)
          .select("id,status")
          .single();
        if (error) throw error;
        return res.status(200).json({ article: data });
      }

      return res.status(400).json({ error: "Unknown news action." });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  } catch (error) {
    if (error?.code === "42P01" || /news_(articles|settings)/i.test(error?.message || "")) {
      return res.status(503).json({ error: "News Engine database setup is pending. Apply supabase/migrations/202611280001_vibr_news_engine.sql first." });
    }
    jsonError(res, error);
  }
};
