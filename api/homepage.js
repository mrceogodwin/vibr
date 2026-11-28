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
      projectCount,
      collabCount,
      bountyCount,
      challengeCount,
      countryRows,
      projects,
      builders,
      bounties,
      collabs,
      challenges
    ] = await Promise.all([
      admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "builder"),
      admin.from("posts").select("id", { count: "exact", head: true }),
      admin.from("collabs").select("id", { count: "exact", head: true }).eq("status", "open"),
      admin.from("bounties").select("id", { count: "exact", head: true }).eq("status", "open"),
      admin.from("challenges").select("id", { count: "exact", head: true }).in("status", ["upcoming", "live"]),
      admin.from("profiles").select("country").limit(5000),
      resolve(
        admin.from("posts")
          .select("id,title,description,tags,niche,image_url,vote_count,created_at,author_id,profiles:author_id(id,username,full_name,avatar_url,country,role),comments(id)")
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
          .select("id,title,description,amount,currency,deadline,tags,status,created_at")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(4)
      ),
      resolve(
        admin.from("collabs")
          .select("id,project,description,roles,country,status,created_at")
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(4)
      ),
      resolve(
        admin.from("challenges")
          .select("id,title,description,prize,deadline,status,created_at")
          .in("status", ["upcoming", "live"])
          .order("created_at", { ascending: false })
          .limit(4)
      )
    ]);

    for (const result of [builderCount, projectCount, collabCount, bountyCount, challengeCount, countryRows]) {
      if (result.error) throw result.error;
    }

    const countries = new Set(
      (countryRows.data || [])
        .map(row => String(row.country || "").trim())
        .filter(Boolean)
    );

    const opportunityItems = [
      ...(bounties || []).map(item => ({
        id: item.id,
        displayTitle: item.title,
        description: item.description,
        kind: "Bounty",
        detail: item.amount ? (item.currency || "USD") + " " + (Number(item.amount) / 100).toLocaleString() : "Paid opportunity",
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
        niche: post.niche || "",
        image_url: post.image_url || "",
        vote_count: post.vote_count || 0,
        created_at: post.created_at,
        author: {
          full_name: author.full_name || author.username || "VIBR Builder",
          username: author.username || "",
          avatar_url: author.avatar_url || "",
          country: author.country || "",
          role: author.role || "builder"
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

    return res.status(200).json({
      stats: {
        builders: builderCount.count || 0,
        projects: projectCount.count || 0,
        collaborations: collabCount.count || 0,
        opportunities: (bountyCount.count || 0) + (challengeCount.count || 0),
        countries: countries.size
      },
      projects: publicProjects,
      builders: safeBuilders,
      opportunities: opportunityItems
    });
  } catch (error) {
    return jsonError(res, error);
  }
};
