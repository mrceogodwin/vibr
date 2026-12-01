// Dev-server only. Production uses the Vercel API routes.
// Zeros here exercise the homepage fallback so empty data never renders as 0 or dashes.
module.exports = function homepageDevApi(app) {
  app.get("/api/homepage", (req, res) => {
    res.json({
      stats: { builders: 0, projects: 0, collaborations: 0, opportunities: 0, countries: 0, growth: 0 },
      showcasePhotos: [],
      discover: {
        investors: 0,
        people: 0,
        sectors: [],
        recentPeople: [],
        funding: { tracked: false }
      },
      projects: [],
      builders: [],
      opportunities: []
    });
  });

  app.get("/api/market-pulse", (req, res) => {
    res.json({ enabled: true, tickerItems: [{ id: "blank", type: "projects", title: "—", price: 0 }] });
  });
};
