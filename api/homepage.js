const { getAdminClient, jsonError } = require("../lib/video-server");

async function resolve(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

  try {
    const admin = getAdminClient();
    const [
      builderCount,
      peopleCount,
      investorCount,
      projectCount,
      collabCount,
      bountyCount,
      challengeCount,
      countryRows,
      taggedProjects,
      recentPeople,
      projects,
      builders,
      bounties,
      collabs,
      challenges
    ] = await Promise.all([
      admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "builder"),
      admin.from("profiles").select("id", { count: "exact", head: true }),
      admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "investor"),
      admin.from("posts").select("id", { count: "exact", head: true }),
      admin.from("collabs").select("id", { count: "exact", head: true }),
      admin.from("bounties").select("id", { count: "exact", head: true }).eq("status", "open"),
      admin.from("challenges").select("id", { count: "exact", head: true }).in("status", ["open", "judging"]),
      admin.from("profiles").select("country").eq("role", "builder").limit(5000),
      resolve(admin.from("posts").select("id,tags").limit(1000)),
      resolve(admin.from("profiles").select("id,full_name,username,country,avatar_url,created_at,role").eq("role", "builder").order("created_at", { ascending: false }).limit(5)),
      resolve(
        admin.from("posts")
          .select("id,title,description,tags,image_url,vote_count,created_at,author_id,profiles:author_id(id,username,full_name,avatar_url,country),comments(id)")
          .order("created_at", { ascending: false })
          .limit(30)
      ),
      resolve(
        admin.from("profiles")
          .select("id,username,full_name,avatar_url,country,bio,stack,vibe_points,rank,role")
          .eq("role", "builder")
          .order("vibe_points", { ascending: false })
          .limit(30)
      ),
      resolve(
        admin.from("bounties")
          .select("id,title,description,amount,tags,status,created_at")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(4)
      ),
      resolve(
        admin.from("collabs")
          .select("id,project,description,roles,status,created_at")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(4)
      ),
      resolve(
        admin.from("challenges")
          .select("id,title,description,prize,deadline,status,created_at")
          .in("status", ["open", "judging"])
          .order("created_at", { ascending: false })
          .limit(4)
      )
    ]);

    for (const result of [builderCount, peopleCount, investorCount, projectCount, collabCount, bountyCount, challengeCount, countryRows]) {
      if (result.error) throw result.error;
    }

    const countries = new Set(
      (countryRows.data || [])
        .map(row => String(row.country || "").trim())
        .filter(Boolean)
    );

    const countryCounts = {};
    (countryRows.data || []).forEach(row => {
      const country = String(row.country || "").replace(/\s*[\u{1F1E6}-\u{1F1FF}]{2}\s*/gu, "").trim() || "Not specified";
      countryCounts[country] = (countryCounts[country] || 0) + 1;
    });
    const discoverCountries = Object.entries(countryCounts)
      .map(([name, count]) => ({ name, count, percentage: builderCount.count ? Math.round(count / builderCount.count * 100) : 0 }))
      .sort((a, b) => b.count - a.count);

    const sectorAliases = [
      { name: "AI & Data", pattern: /\b(ai|artificial intelligence|machine learning|data science|ml)\b/i },
      { name: "FinTech", pattern: /\b(fintech|payments?|banking|finance|crypto)\b/i },
      { name: "HealthTech", pattern: /\b(health|medical|clinic|healthtech)\b/i },
      { name: "EdTech", pattern: /\b(edtech|education|learning|school)\b/i },
      { name: "ClimateTech", pattern: /\b(climate|energy|clean ?tech|agri|agriculture)\b/i },
      { name: "Marketplace", pattern: /\b(marketplace|commerce|e-?commerce)\b/i },
      { name: "SaaS", pattern: /\b(saas|subscription|software as a service)\b/i },
      { name: "Software & Web", pattern: /\b(react|next\.?js|javascript|typescript|software|web|api|developer tools?)\b/i }
    ];
    const sectorCounts = {};
    (taggedProjects || []).forEach(project => {
      const text = (project.tags || []).join(" ");
      const matched = sectorAliases.find(sector => sector.pattern.test(text));
      const name = matched ? matched.name : "Other";
      sectorCounts[name] = (sectorCounts[name] || 0) + 1;
    });
    const discoverSectors = Object.entries(sectorCounts)
      .map(([name, count]) => ({ name, count, percentage: taggedProjects.length ? Math.round(count / taggedProjects.length * 100) : 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
    const discoverPeople = (recentPeople || []).map(person => ({
      id: person.id,
      name: person.full_name || person.username || "VIBR Builder",
      username: person.username || "",
      country: String(person.country || "").replace(/\\s*[\\u{1F1E6}-\\u{1F1FF}]{2}\\s*/gu, "").trim(),
      avatar_url: person.avatar_url || "",
      joinedAt: person.created_at || null
    }));

    const opportunityItems = [
      ...(bounties || []).map(item => ({
        id: item.id,
        displayTitle: item.title,
        description: item.description,
        kind: "Bounty",
        detail: item.amount ? "USD " + (Number(item.amount) / 100).toLocaleString() : "Paid opportunity",
        page: "bounties",
        created_at: item.created_at
      })),
      ...(challenges || []).map(item => ({
        id: item.id,
        displayTitle: item.title,
        description: item.description,
        kind: "Grant / Challenge",
        detail: item.prize ? "Prize available" : "Challenge",
        page: "hackathons",
        created_at: item.created_at
      })),
      ...(collabs || []).map(item => ({
        id: item.id,
        displayTitle: item.project,
        description: item.description,
        kind: "Collaboration",
        detail: (item.roles || []).slice(0, 2).join(" · ") || "Find a teammate",
        page: "collabs",
        created_at: item.created_at
      }))
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);

    const publicProjects = (projects || []).map(post => {
      const author = post.profiles || {};
      return {
        id: post.id,
        title: post.title,
        description: post.description,
        tags: post.tags || [],
        image_url: post.image_url || "",
        vote_count: post.vote_count || 0,
        created_at: post.created_at,
        author: {
          full_name: author.full_name || author.username || "VIBR Builder",
          username: author.username || "",
          avatar_url: author.avatar_url || "",
          country: author.country || "",
        },
        comment_count: Array.isArray(post.comments) ? post.comments.length : 0
      };
    });

    const safeBuilders = (builders || []).map(person => ({
      id: person.id,
      full_name: person.full_name || "",
      username: person.username || "",
      avatar_url: person.avatar_url || "",
      country: person.country || "",
      bio: person.bio || "",
      stack: person.stack || [],
      vibe_points: person.vibe_points || 0,
      rank: person.rank || "Seedling"
    }));

    let networkGrowth = null;
    try {
      const day = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const recentStart = new Date(now - 30 * day).toISOString();
      const previousStart = new Date(now - 60 * day).toISOString();
      const [recentGrowth, previousGrowth] = await Promise.all([
        admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", recentStart),
        admin.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", previousStart).lt("created_at", recentStart)
      ]);
      if (!recentGrowth.error && !previousGrowth.error && previousGrowth.count > 0 && recentGrowth.count !== previousGrowth.count) {
        const delta = ((recentGrowth.count - previousGrowth.count) / previousGrowth.count) * 100;
        if (Number.isFinite(delta) && delta !== 0) networkGrowth = Math.round(delta * 10) / 10;
      }
    } catch (growthError) {
      networkGrowth = null;
    }

    let showcasePhotos = [];
    try {
      const { data: photoRows, error: photoError } = await admin
        .from("profiles")
        .select("id,full_name,username,avatar_url,role")
        .or("full_name.ilike.Timi%,full_name.ilike.Ada%,full_name.ilike.Musa%,full_name.ilike.Nana%,username.ilike.timi%,username.ilike.ada%,username.ilike.musa%,username.ilike.nana%")
        .limit(40);
      if (!photoError && Array.isArray(photoRows)) {
        showcasePhotos = photoRows.filter(person => person && person.avatar_url).map(person => ({
          id: person.id,
          name: person.full_name || person.username || "",
          username: person.username || "",
          avatar_url: person.avatar_url,
          role: person.role || ""
        }));
      }
    } catch (photoLookupError) {
      showcasePhotos = [];
    }

    return res.status(200).json({
      stats: {
        builders: builderCount.count || 0,
        projects: projectCount.count || 0,
        collaborations: collabCount.count || 0,
        opportunities: (bountyCount.count || 0) + (challengeCount.count || 0),
        countries: countries.size,
        growth: networkGrowth
      },
      showcasePhotos,
      discover: {
        projects: projectCount.count || 0,
        investors: investorCount.count || 0,
        people: builderCount.count || 0,
        sectors: discoverSectors,
        countries: discoverCountries,
        recentPeople: discoverPeople,
        funding: { tracked: false, message: "Funding-round data is not yet recorded in VIBR." }
      },
      projects: publicProjects,
      builders: safeBuilders,
      opportunities: opportunityItems
    });
  } catch (error) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      live: false,
      error: String(error && error.message || "Homepage data is unavailable."),
      stats: { builders: 0, projects: 0, collaborations: 0, opportunities: 0, countries: 0, growth: 0 },
      showcasePhotos: [],
      discover: { investors: 0, people: 0, sectors: [], countries: [], recentPeople: [], funding: { tracked: false } },
      projects: [],
      builders: [],
      opportunities: []
    });
  }
};
