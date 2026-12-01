import { useCallback, useEffect, useRef, useState } from "react";
import "./HomeFlagship.css";
import { subscribeNewsletter } from "./publicSupabase";
import { LAND_RINGS } from "./globeLand";

const NAV = [
  ["Explore", "feed"],
  ["Projects", "feed"],
  ["People", "leaderboard"],
  ["Opportunities", "bounties"],
  ["Resources", "hackathons"],
];

const TICKER_FALLBACK = [
  { icon: "rocket", text: "New project: ZuriPay" },
  { icon: "user", text: "New builder: Ada K." },
  { icon: "layers", text: "Funding: $300K Seed" },
  { icon: "briefcase", text: "Opportunity: Product Designer" },
  { icon: "heart", text: "Discussion: AI in Africa" },
  { icon: "rocket", text: "New project: Mino Markets" },
  { icon: "user", text: "New builder: Timi O." },
  { icon: "layers", text: "Funding: $1.2M Seed" },
  { icon: "briefcase", text: "Opportunity: Frontend Engineer" },
  { icon: "heart", text: "Discussion: Climate in Kenya" },
];

const SEARCH_PHRASES = [
  'Try "AI startups in Africa"',
  'Try "Fintech founders in Lagos"',
  'Try "Investors in Nairobi"',
  'Try "HealthTech projects in Ghana"',
  'Try "Designers in Accra"',
];

const TOPICS = ["AI & Data", "Fintech", "HealthTech", "EdTech", "Climate", "SaaS"];

const SECTORS = [
  { name: "AI & Data", fallback: 1420, icon: "users", tone: "purple", keys: ["ai & data", "ai"] },
  { name: "Fintech", fallback: 1980, icon: "layers", tone: "purple", keys: ["fintech"] },
  { name: "HealthTech", fallback: 970, icon: "heart", tone: "pink", keys: ["healthtech", "health"] },
  { name: "EdTech", fallback: 720, icon: "cap", tone: "purple", keys: ["edtech", "education"] },
  { name: "Climate", fallback: 540, icon: "sprout", tone: "green", keys: ["climate", "climatetech"] },
  { name: "SaaS", fallback: 1120, icon: "cubes", tone: "purple", keys: ["saas"] },
];

const BUILDERS = [
  { id: "timi", name: "Timi O.", role: "Founder", avatar: "avatar-timi", photo: "photo-1" },
  { id: "ada", name: "Ada K.", role: "Product", avatar: "avatar-ada", photo: "photo-2" },
  { id: "musa", name: "Musa B.", role: "Investor", avatar: "avatar-musa", photo: "photo-3" },
  { id: "nana", name: "Nana A.", role: "Designer", avatar: "avatar-nana", photo: "photo-4" },
];

const INSIGHT_TABS = ["Overview", "Startups", "Investors", "Funding", "People"];
const DONUT = [
  { name: "SaaS", pct: 22, color: "#a855f7" },
  { name: "FinTech", pct: 18, color: "#60a5fa" },
  { name: "HealthTech", pct: 16, color: "#f472b6" },
  { name: "Marketplace", pct: 14, color: "#4ade80" },
  { name: "AI & Data", pct: 12, color: "#c084fc" },
  { name: "Others", pct: 18, color: "#6b7280" },
];
const BARS = [
  { name: "VC", value: 78 },
  { name: "Corporate", value: 52 },
  { name: "Angel", value: 36 },
];
const FEATURED = [
  { mark: "M", tone: "purple", name: "Mino Markets", place: "Fintech · Kenya", copy: "Kenyan prediction-markets platform where users trade on real-world events.", pills: [["Live", "green"], ["Fundraising", "purple"]] },
  { mark: "L", tone: "green", name: "Lipa Later", place: "Lending · Kenya", copy: "Buy now, pay later for everyday needs across East Africa.", pills: [["Series B", "line"], ["$1.7M", "green"]] },
  { mark: "A", tone: "amber", name: "Axmed", place: "HealthTech · Nigeria", copy: "AI-powered primary healthcare for African communities.", pills: [["Grant", "line"], ["$4.3M", "green"]] },
];
const OPPORTUNITIES = [
  { icon: "layers", title: "$300K Seed Fund", copy: "For African AI startups", pill: "Funding", page: "bounties" },
  { icon: "users", title: "Product Designer (Remote)", copy: "Join a fast-growing fintech team", pill: "Talent", page: "bounties" },
  { icon: "bolt", title: "VIBR Build Sprint", copy: "A 2-week product challenge", pill: "Program", page: "hackathons" },
  { icon: "cubes", title: "Tech Partnership", copy: "For healthtech solutions in Africa", pill: "Partnership", page: "collabs" },
];
const LEARN = [
  { icon: "book", title: "Guides & Playbooks", copy: "Practical resources for builders", page: "hackathons" },
  { icon: "play", title: "Expert Talks", copy: "Insights from Africa’s top builders", page: "hackathons" },
  { icon: "calendar", title: "Events & Hackathons", copy: "Join upcoming builder events", page: "hackathons" },
  { icon: "briefcase", title: "Opportunities", copy: "Funding, programs and more", page: "bounties" },
];
const PEOPLE_ROWS = [
  { name: "Martin De", role: "Founder · Lagos", photo: "photo-1" },
  { name: "Mino Markets", role: "Team · Nairobi", photo: "photo-2" },
  { name: "Jayden M.", role: "Builder · Accra", photo: "photo-3" },
];

function positive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function formatInt(value) {
  return Math.round(value).toLocaleString("en-US");
}

function formatFunding(value) {
  if (value >= 1e9) return "$" + (value / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (value >= 1e6) return "$" + (value / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (value >= 1e3) return "$" + (value / 1e3).toFixed(value >= 1e4 ? 0 : 1).replace(/\.0$/, "") + "K";
  return "$" + formatInt(value);
}

function formatGrowth(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number === 0) return "+6.4%";
  const abs = Math.abs(number).toFixed(1).replace(/\.0$/, "");
  return (number > 0 ? "+" : "-") + abs + "%";
}

function formatPlus(value) {
  const number = positive(value);
  if (number == null) return "+58K";
  if (number >= 10000) return "+" + Math.round(number / 1000) + "K";
  if (number >= 1000) return "+" + (number / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  return "+" + formatInt(number);
}

function cleanTicker(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (/^[—–\-−.0\s$]+$/.test(text)) return "";
  if (/(^|\s)[—–\-−](\s|$)/.test(text)) return "";
  if (/(^|\s)\$?0+(\.0+)?(\s|$)/.test(text)) return "";
  return text.slice(0, 72);
}

function sectorCount(sectors, sector) {
  const rows = Array.isArray(sectors) ? sectors : [];
  const row = rows.find(item => sector.keys.includes(String(item?.name || "").toLowerCase()));
  return positive(row?.count) ?? sector.fallback;
}

function tickerItems(home, pulse) {
  const items = [];
  const push = (icon, value) => {
    const clean = cleanTicker(value);
    if (!clean || items.some(item => item.text === clean)) return;
    items.push({ icon, text: clean });
  };
  (Array.isArray(pulse?.tickerItems) ? pulse.tickerItems : []).forEach(item => {
    if (item?.type === "market") {
      if (positive(item.price) == null) return;
      push("layers", item.label || item.symbol);
      return;
    }
    if (item?.type === "projects") {
      const title = cleanTicker(item.title);
      if (title) push("rocket", "New project: " + title);
      return;
    }
    if (item?.type === "bounties" || item?.type === "collaborations") {
      const title = cleanTicker(item.title);
      if (title) push("briefcase", "Opportunity: " + title);
      return;
    }
    if (item?.type === "builders") {
      push("user", "New builder joined");
      return;
    }
    const title = cleanTicker(item?.title);
    if (!title) return;
    if (/discussion/i.test(title)) push("heart", title);
    else if (/fund/i.test(title)) push("layers", title);
    else push("bolt", title);
  });
  (Array.isArray(home?.projects) ? home.projects : []).slice(0, 4).forEach(project => {
    const title = cleanTicker(project.title);
    if (title) push("rocket", "New project: " + title);
  });
  (Array.isArray(home?.builders) ? home.builders : []).slice(0, 3).forEach(person => {
    const name = cleanTicker(person.full_name || person.username);
    if (name) push("user", "New builder: " + name);
  });
  (Array.isArray(home?.opportunities) ? home.opportunities : []).slice(0, 3).forEach(item => {
    const title = cleanTicker(item.displayTitle);
    if (title) push("briefcase", "Opportunity: " + title);
  });
  TICKER_FALLBACK.forEach(item => {
    if (items.length >= TICKER_FALLBACK.length) return;
    push(item.icon, item.text);
  });
  return items.length ? items : TICKER_FALLBACK;
}

function Icon({ name, size = 22 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    bolt: <path d="m13 2-2 8h7l-8 12 2-8H5l8-12Z" />,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4A4.8 4.8 0 0 1 14.5 17.8V19" /><circle cx="16.2" cy="8.2" r="2.3" /><path d="M17 13.2a3.8 3.8 0 0 1 3.5 3.6V19" /></>,
    layers: <><path d="m12 3 8 4.5L12 12 4 7.5 12 3Z" /><path d="m4 12 8 4.5L20 12" /><path d="m4 16.2 8 4.5 8-4.5" /></>,
    heart: <path d="M12 19s-7-4.2-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.8-7 9-7 9Z" />,
    cap: <><path d="m2.5 9 9.5-5 9.5 5L12 14 2.5 9Z" /><path d="M6.5 11.5V16c1.8 1.4 3.6 2 5.5 2s3.7-.6 5.5-2v-4.5" /></>,
    sprout: <><path d="M12 21V11" /><path d="M12 13c0-4 2.5-7 7-8-1 5-4 8-7 8Z" /><path d="M12 15c0-3-2-5.5-6-6 1 4 3.2 6 6 6Z" /></>,
    cubes: <><path d="m12 3 7 4v6.5L12 18l-7-4.5V7l7-4Z" /><path d="M12 11.2 19 7M12 11.2 5 7M12 11.2V18" /></>,
    pin: <><path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" /><circle cx="12" cy="11" r="2.1" /></>,
    refresh: <><path d="M20 12a8 8 0 0 1-13.5 5.8" /><path d="M4 12a8 8 0 0 1 13.5-5.8" /><path d="M16 6h2.2V3.6M8 18H5.8v2.4" /></>,
    chart: <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z" /><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3" /></>,
    rocket: <><path d="M14 14.5 9.5 19l-1.2-3.3L5 14.5 9.5 10" /><path d="M14 10c2.8-2.8 6.2-4 8.5-4.2-.2 2.3-1.4 5.7-4.2 8.5L14 10Z" /><path d="M9.5 10 14 14.5c-2.2 1.2-4.4 1.6-6.2.8-.8-1.8-.4-4 .8-6.2Z" /><circle cx="16.2" cy="7.8" r="1" /></>,
    user: <><circle cx="12" cy="8" r="3" /><path d="M5.2 19.2v-.6a4.8 4.8 0 0 1 4.8-4.6h4a4.8 4.8 0 0 1 4.8 4.6v.6" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M8 7V5.8A1.8 1.8 0 0 1 9.8 4h4.4A1.8 1.8 0 0 1 16 5.8V7M3 12h18" /></>,
    play: <path d="m8 5.5 11 6.5-11 6.5Z" />,
    calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M8 3.5V7M16 3.5V7M3.5 10h17" /></>,
    chevL: <path d="m14.5 6-6 6 6 6" />,
    chevR: <path d="m9.5 6 6 6-6 6" />,
  };
  return <svg {...common}>{paths[name] || paths.bolt}</svg>;
}

function HdImage({ name, alt, className, priority = false, width = 800, height = 800 }) {
  const base = "/home/flagship/" + name;
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={base + "-1x.avif 1x, " + base + "-2x.avif 2x"} />
      <source type="image/webp" srcSet={base + "-1x.webp 1x, " + base + "-2x.webp 2x"} />
      <img src={base + "-2x.webp"} alt={alt} width={width} height={height} loading={priority ? "eager" : "lazy"} decoding="async" fetchpriority={priority ? "high" : undefined} />
    </picture>
  );
}

function Verified() {
  return (
    <svg className="vh-verified" viewBox="0 0 16 16" aria-label="Verified" role="img">
      <circle cx="8" cy="8" r="8" fill="#3B82F6" />
      <path d="M4.4 8.2 6.7 10.5 11.6 5.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Flag({ code }) {
  if (code === "ng") {
    return <svg className="vh-flag" viewBox="0 0 18 12" aria-hidden="true"><rect width="6" height="12" fill="#008751" /><rect x="6" width="6" height="12" fill="#fff" /><rect x="12" width="6" height="12" fill="#008751" /></svg>;
  }
  if (code === "ke") {
    return (
      <svg className="vh-flag" viewBox="0 0 18 12" aria-hidden="true">
        <rect width="18" height="12" fill="#fff" />
        <rect width="18" height="3.2" y="0" fill="#000" />
        <rect width="18" height="2.2" y="4.9" fill="#BB0000" />
        <rect width="18" height="3.2" y="8.8" fill="#006600" />
        <ellipse cx="9" cy="6" rx="2.1" ry="2.6" fill="#BB0000" stroke="#000" strokeWidth=".4" />
      </svg>
    );
  }
  return (
    <svg className="vh-flag" viewBox="0 0 18 12" aria-hidden="true">
      <rect width="18" height="4" fill="#CE1126" />
      <rect y="4" width="18" height="4" fill="#FCD116" />
      <rect y="8" width="18" height="4" fill="#006B3F" />
      <polygon points="9,2.7 9.7,4.7 11.8,4.7 10.1,5.9 10.7,7.9 9,6.7 7.3,7.9 7.9,5.9 6.2,4.7 8.3,4.7" fill="#000" />
    </svg>
  );
}

function Logos() {
  return (
    <div className="vh-logos" aria-label="Trusted by African builders">
      <svg className="vh-logo" viewBox="0 0 92 36" role="img" aria-label="aws"><text x="0" y="20" fill="#fff">aws</text><path d="M6 24c12 8 46 8 64-2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /><path d="M62 18.5 74 24l-8 6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="vh-logo" viewBox="0 0 118 36" role="img" aria-label="Google"><text x="0" y="24" fill="#fff">Google</text></svg>
      <svg className="vh-logo" viewBox="0 0 168 36" role="img" aria-label="Microsoft"><rect x="0" y="6" width="10" height="10" fill="#fff" /><rect x="13" y="6" width="10" height="10" fill="#fff" /><rect x="0" y="19" width="10" height="10" fill="#fff" /><rect x="13" y="19" width="10" height="10" fill="#fff" /><text x="30" y="24" fill="#fff">Microsoft</text></svg>
      <svg className="vh-logo" viewBox="0 0 196 36" role="img" aria-label="Flutterwave"><path d="M2 20c4-7 8-7 12 0s8 7 12 0 8-7 12 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" /><text x="46" y="24" fill="#fff">Flutterwave</text></svg>
    </div>
  );
}

const LAND_BOXES = LAND_RINGS.map(ring => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  ring.forEach(([lon, lat]) => {
    if (lon < x0) x0 = lon;
    if (lon > x1) x1 = lon;
    if (lat < y0) y0 = lat;
    if (lat > y1) y1 = lat;
  });
  return [x0, x1, y0, y1];
});

function onLand(lon, lat) {
  for (let r = 0; r < LAND_RINGS.length; r += 1) {
    const box = LAND_BOXES[r];
    if (lon < box[0] || lon > box[1] || lat < box[2] || lat > box[3]) continue;
    const ring = LAND_RINGS[r];
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function Globe() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    let frame = 0;
    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const radius = height * 1.05;
      const cx = width * 0.58;
      const cy = radius + 8;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      const body = ctx.createRadialGradient(cx, cy - radius * 0.35, radius * 0.1, cx, cy, radius);
      body.addColorStop(0, "#14141f");
      body.addColorStop(1, "#0B0B16");
      ctx.fillStyle = body;
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 1, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = "rgba(168, 130, 255, 0.35)";
      ctx.lineWidth = 20;
      ctx.shadowColor = "rgba(168, 130, 255, 0.35)";
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, Math.PI * 1.12, Math.PI * 1.88);
      ctx.strokeStyle = "rgba(214, 196, 255, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const lon0 = 20 * Math.PI / 180;
      const lat0 = -10 * Math.PI / 180;
      const project = (latD, lonD) => {
        const lat = latD * Math.PI / 180;
        const lon = lonD * Math.PI / 180;
        const cosLat = Math.cos(lat);
        const sinLat = Math.sin(lat);
        const dLon = lon - lon0;
        return {
          x: cosLat * Math.sin(dLon),
          y: Math.cos(lat0) * sinLat - Math.sin(lat0) * cosLat * Math.cos(dLon),
          z: Math.sin(lat0) * sinLat + Math.cos(lat0) * cosLat * Math.cos(dLon),
        };
      };

      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(176, 166, 214, 0.14)";
      const stroke = (pts) => {
        if (pts.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };
      for (let lat = -60; lat <= 75; lat += 15) {
        let pts = [];
        for (let lon = -180; lon <= 180; lon += 3) {
          const p = project(lat, lon);
          if (p.z <= 0.04) { stroke(pts); pts = []; continue; }
          pts.push([cx + p.x * radius, cy - p.y * radius]);
        }
        stroke(pts);
      }
      for (let lon = -180; lon < 180; lon += 15) {
        let pts = [];
        for (let lat = -75; lat <= 75; lat += 3) {
          const p = project(lat, lon);
          if (p.z <= 0.04) { stroke(pts); pts = []; continue; }
          pts.push([cx + p.x * radius, cy - p.y * radius]);
        }
        stroke(pts);
      }

      const step = (3 / radius) * (180 / Math.PI);
      const cell = 3.2;
      const used = new Set();
      for (let lat = -50; lat <= 72; lat += step) {
        for (let lon = -100; lon <= 150; lon += step) {
          if (!onLand(lon, lat)) continue;
          const p = project(lat, lon);
          if (p.z < 0.07) continue;
          const sx = cx + p.x * radius;
          const sy = cy - p.y * radius;
          if (sx < -2 || sy < -2 || sx > width + 2 || sy > height + 2) continue;
          const key = ((sx / cell) | 0) + ":" + ((sy / cell) | 0);
          if (used.has(key)) continue;
          used.add(key);
          ctx.globalAlpha = Math.min(0.9, 0.28 + 0.62 * p.z);
          ctx.fillStyle = "#B9A7FF";
          ctx.beginPath();
          ctx.arc(sx, sy, 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    const schedule = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => { frame = 0; draw(); });
    };
    draw();
    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return <canvas ref={ref} className="vh-globe" aria-hidden="true" />;
}

function Wordmark() {
  return (
    <span className="vh-wordmark-lockup">
      <span className="vh-wordmark-letters">VIBR</span>
      <i className="vh-wordmark-dot" aria-hidden="true" />
    </span>
  );
}

function ArrowLabel({ children }) {
  return <span className="vh-arrow-label">{children} <Icon name="arrow" size={15} /></span>;
}

// Static cutouts stand in for walk cycles. Drop-in files, when supplied, are picked up
// by setting webm / hevc / sheet on each walker. Paths stay null until those files exist
// so the page does not request missing media.
const WALKERS = [
  { id: "walker-01", label: "Young builder with a backpack", fallback: "walker-01", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: 0, travel: "right", pause: false, height: 112, ratio: 0.6, step: 0.46, slot: "2%", z: 2 },
  { id: "walker-02", label: "Builder with a tote bag", fallback: "walker-02", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -4.6, travel: "right", pause: false, height: 116, ratio: 0.556, step: 0.5, slot: "12%", z: 3 },
  { id: "walker-03", label: "Builder in an orange hoodie", fallback: "walker-03", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -9.2, travel: "right", pause: false, height: 120, ratio: 0.593, step: 0.52, slot: "21%", z: 4 },
  { id: "walker-04", label: "Shorter builder with a backpack", fallback: "walker-04", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -13.8, travel: "right", pause: false, turn: true, height: 106, ratio: 0.565, step: 0.56, slot: "30%", z: 2 },
  { id: "walker-05", label: "Builder with headphones", fallback: "walker-05", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -18.4, travel: "right", pause: false, height: 118, ratio: 0.574, step: 0.44, slot: "40%", z: 3 },
  { id: "walker-06", label: "Builder looking at a phone", fallback: "walker-06", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -23, travel: "right", pause: false, height: 110, ratio: 0.538, step: 0.48, slot: "52%", z: 3 },
  { id: "walker-07", label: "Builder in a cap", fallback: "walker-07", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -27.6, travel: "right", pause: false, height: 114, ratio: 0.511, step: 0.5, slot: "61%", z: 4 },
  { id: "walker-08", label: "Builder carrying a laptop", fallback: "walker-08", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -32.2, travel: "right", pause: false, turn: true, height: 112, ratio: 0.564, step: 0.54, slot: "70%", z: 2 },
  { id: "walker-09", label: "Builder in a gray hoodie", fallback: "walker-09", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -36.8, travel: "right", pause: false, height: 108, ratio: 0.586, step: 0.58, slot: "79%", z: 2 },
  { id: "walker-10", label: "Builder with a coffee cup", fallback: "walker-10", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 46, delay: -41.4, travel: "right", pause: false, turn: true, height: 110, ratio: 0.55, step: 0.5, slot: "90%", z: 3 },
];

function WalkerMedia({ walker }) {
  const [mode, setMode] = useState(walker.webm || walker.hevc ? "video" : walker.sheet ? "sheet" : "still");
  if (mode === "video") {
    return (
      <video muted loop playsInline preload="none" onError={() => setMode(walker.sheet ? "sheet" : "still")}>
        {walker.webm ? <source src={walker.webm} type="video/webm" /> : null}
        {walker.hevc ? <source src={walker.hevc} type='video/mp4; codecs="hvc1"' /> : null}
      </video>
    );
  }
  if (mode === "sheet") {
    return <span className="vh-sheet" style={{ backgroundImage: "url(" + walker.sheet + ")", "--frames": walker.frames, "--fw": walker.frameWidth + "px" }} />;
  }
  return <HdImage name={walker.fallback} alt="" width={480} height={860} />;
}

function GiantLetters({ text, tone }) {
  return text.split("").map((char, index) => (
    <span className={"vh-giant-letter is-" + tone} key={tone + index}>
      <span className="vh-giant-base">{char}</span>
      <span className="vh-giant-glow" aria-hidden="true">{char}</span>
    </span>
  ));
}

function GiantWordmark() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const letters = root.querySelector(".vh-giant-letters");
    if (!letters) return undefined;
    let lastWidth = 0;
    const fit = () => {
      const width = root.clientWidth;
      if (!width || Math.abs(width - lastWidth) < 2) return;
      lastWidth = width;
      const target = width * 0.96;
      let low = 28;
      let high = 220;
      for (let step = 0; step < 12; step += 1) {
        const mid = (low + high) / 2;
        letters.style.fontSize = mid + "px";
        if (letters.scrollWidth > target) high = mid;
        else low = mid;
      }
      letters.style.fontSize = low + "px";
    };
    fit();
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        fit();
      });
    });
    observer.observe(root);
    const fonts = document.fonts;
    if (fonts && fonts.ready) fonts.ready.then(fit).catch(() => {});
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduce.matches || !fine.matches) return undefined;

    const letters = [...root.querySelectorAll(".vh-giant-letter")];
    const glows = letters.map(letter => letter.querySelector(".vh-giant-glow"));
    const spot = root.querySelector(".vh-giant-spot");
    let centers = [];
    let frame = 0;
    let tracking = false;
    let point = { x: 0, y: 0 };

    const measure = () => {
      centers = letters.map(letter => {
        const rect = letter.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.72 };
      });
    };

    const paint = () => {
      frame = 0;
      if (!tracking) return;
      const bounds = root.getBoundingClientRect();
      if (spot) spot.style.transform = "translate3d(" + (point.x - bounds.left) + "px," + (point.y - bounds.top) + "px,0)";
      letters.forEach((letter, index) => {
        const center = centers[index];
        if (!center) return;
        const dx = point.x - center.x;
        const dy = point.y - center.y;
        const dist = Math.hypot(dx, dy);
        const reach = 220;
        const influence = dist >= reach ? 0 : Math.cos((dist / reach) * Math.PI * 0.5);
        const lift = influence * 7;
        const magX = Math.max(-6, Math.min(6, dx * 0.04 * influence));
        const scale = 1 + influence * 0.032;
        letter.style.transform = "translate3d(" + magX.toFixed(2) + "px," + (-lift).toFixed(2) + "px,0) scale(" + scale.toFixed(3) + ")";
        if (glows[index]) glows[index].style.opacity = influence.toFixed(3);
      });
    };

    const onEnter = () => {
      measure();
      tracking = true;
      root.classList.add("is-tracking");
    };
    const onMove = (event) => {
      if (!tracking) onEnter();
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const onLeave = () => {
      tracking = false;
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      root.classList.remove("is-tracking");
      letters.forEach(letter => { letter.style.transform = ""; });
      glows.forEach(glow => { if (glow) glow.style.opacity = ""; });
      if (spot) spot.style.transform = "translate3d(-480px,-480px,0)";
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);
    const fonts = document.fonts;
    if (fonts && fonts.ready) fonts.ready.then(measure).catch(() => {});
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div className="vh-wrap vh-giant-wrap">
      <div className="vh-giant" ref={rootRef} aria-label="VIBR Africa">
        <span className="vh-giant-spot" aria-hidden="true" />
        <span className="vh-giant-line">
          <span className="vh-giant-letters" aria-hidden="true">
            <GiantLetters text="VIBR" tone="vibr" />
            <span className="vh-giant-gap" aria-hidden="true"> </span>
            <GiantLetters text="AFRICA" tone="africa" />
            <i className="vh-wordmark-dot vh-giant-dot" aria-hidden="true" />
          </span>
        </span>
        <p className="vh-giant-kicker"><span>— Built by Africa, for the world</span></p>
      </div>
    </div>
  );
}

function WalkerParade() {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(motion.matches);
    apply();
    motion.addEventListener("change", apply);
    const node = ref.current;
    let ready = false;
    const timer = window.setTimeout(() => { ready = true; }, 500);
    const observer = new IntersectionObserver(([entry]) => {
      if (!ready && !entry.isIntersecting) return;
      setPlaying(entry.isIntersecting);
    }, { rootMargin: "160px" });
    if (node) observer.observe(node);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", apply);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.querySelectorAll("video").forEach(video => {
      if (playing && !reduce) {
        const pending = video.play();
        if (pending && pending.catch) pending.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [playing, reduce]);

  const state = reduce ? " is-reduced" : playing ? " is-playing" : " is-paused";
  return (
    <div className={"vh-parade" + state} ref={ref} aria-hidden="true">
      {WALKERS.map(walker => (
        <div
          key={walker.id}
          className={"vh-walker" + (walker.turn ? " is-turn" : "") + (walker.pause ? " is-pause" : "")}
          style={{ "--dur": walker.duration + "s", "--delay": walker.delay + "s", "--h": walker.height + "px", "--ratio": walker.ratio, "--step": walker.step + "s", "--slot": walker.slot, "--z": walker.z }}
        >
          <div className="vh-walker-bob">
            <div className="vh-walker-sway">
              <WalkerMedia walker={walker} />
            </div>
          </div>
        </div>
      ))}
      <div className="vh-parade-floor" />
    </div>
  );
}

function SocialIcon({ name }) {
  const common = { viewBox: "0 0 24 24", width: 16, height: 16, fill: "currentColor", "aria-hidden": true };
  if (name === "X") return <svg {...common}><path d="M14.7 10.3 21.4 3h-1.6l-5.8 6.4L9.2 3H3.2l7 10L3 21h1.6l6.2-6.8L14.6 21h6zM5.4 4.2h2.5l10.6 15.1h-2.5z" /></svg>;
  if (name === "LinkedIn") return <svg {...common}><path d="M5.7 3.3A1.9 1.9 0 1 1 4 5.2a1.9 1.9 0 0 1 1.7-1.9zM4.2 8.2H7.2V21H4.2zM9.4 8.2h2.9v1.8h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.7 2 3.7 4.6V21h-3v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21h-3z" /></svg>;
  if (name === "YouTube") return <svg {...common}><path d="M23 12.2s0-3.2-.4-4.6a3 3 0 0 0-2.1-2.1C18.9 5 12 5 12 5s-6.9 0-8.5.5a3 3 0 0 0-2.1 2.1C1 9 1 12.2 1 12.2s0 3.2.4 4.6a3 3 0 0 0 2.1 2.1C5.1 19.4 12 19.4 12 19.4s6.9 0 8.5-.5a3 3 0 0 0 2.1-2.1c.4-1.4.4-4.6.4-4.6zM9.8 15.5v-6.6l5.8 3.3z" /></svg>;
  if (name === "Instagram") return <svg {...common}><path d="M12 7.2A4.8 4.8 0 1 0 16.8 12 4.8 4.8 0 0 0 12 7.2zm0 7.9A3.1 3.1 0 1 1 15.1 12 3.1 3.1 0 0 1 12 15.1zM17.8 6.9a1.1 1.1 0 1 1-1.1-1.1 1.1 1.1 0 0 1 1.1 1.1zM21.4 7.4a6.3 6.3 0 0 0-1.7-4.5 6.3 6.3 0 0 0-4.5-1.7C13.9 1.1 10.1 1.1 8.8 1.2A6.3 6.3 0 0 0 4.3 2.9 6.3 6.3 0 0 0 2.6 7.4C2.5 8.7 2.5 12.5 2.6 13.8a6.3 6.3 0 0 0 1.7 4.5 6.3 6.3 0 0 0 4.5 1.7c1.3.1 5.1.1 6.4 0a6.3 6.3 0 0 0 4.5-1.7 6.3 6.3 0 0 0 1.7-4.5c.1-1.3.1-5.1 0-6.4zM19.3 16a3.6 3.6 0 0 1-2 2c-1.4.6-4.7.4-6.3.4s-4.9.2-6.3-.4a3.6 3.6 0 0 1-2-2c-.6-1.4-.4-4.7-.4-6.3s-.2-4.9.4-6.3a3.6 3.6 0 0 1 2-2c1.4-.6 4.7-.4 6.3-.4s4.9-.2 6.3.4a3.6 3.6 0 0 1 2 2c.6 1.4.4 4.7.4 6.3s.2 4.9-.4 6.3z" /></svg>;
  return <svg {...common}><path d="M14.2 3.2c.8 1.6 1.9 2.7 3.4 3.2v2.4a6.6 6.6 0 0 1-3.5-1v6.7a5.5 5.5 0 1 1-5.5-5.5c.2 0 .5 0 .7.1v2.6a2.9 2.9 0 1 0 2 2.8V3.2z" /></svg>;
}

function AfricaDots() {
  return (
    <svg className="vh-africa" viewBox="0 0 200 240" aria-hidden="true">
      <defs>
        <pattern id="vh-africa-dots" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1.7" cy="1.7" r="1.35" fill="#c084fc" />
        </pattern>
        <clipPath id="vh-africa-clip">
          <path d="M96 10c22-2 40 12 50 30 8 16 8 30 18 44 12 16 22 24 18 44-4 22-16 34-28 50-12 16-24 32-42 36-16 4-28-8-36-22-10-16-18-28-32-40-16-14-30-24-28-46 2-20 18-28 26-46 8-18 2-40 18-52 12-8 28-10 36-8z" />
        </clipPath>
      </defs>
      <g clipPath="url(#vh-africa-clip)">
        <rect width="200" height="240" fill="url(#vh-africa-dots)" />
      </g>
    </svg>
  );
}

function Donut({ items }) {
  const segments = segmentsFor(items && items.length ? items : DONUT);
  return (
    <div className="vh-donut-wrap">
      <svg className="vh-donut" viewBox="0 0 100 100" aria-hidden="true">
        {segments.map(segment => (
          <circle key={segment.name} cx="50" cy="50" r={segment.radius} fill="none" stroke={segment.color} strokeWidth="12" strokeDasharray={segment.dash} strokeDashoffset={segment.offset} transform="rotate(-90 50 50)" />
        ))}
      </svg>
      <ul>
        {(items && items.length ? items : DONUT).map(segment => (
          <li key={segment.name}><i style={{ background: segment.color }} />{segment.name}</li>
        ))}
      </ul>
    </div>
  );
}

function Bars() {
  return (
    <div className="vh-bars" aria-hidden="true">
      {BARS.map(bar => (
        <div key={bar.name}>
          <span style={{ height: bar.value + "%" }} />
          <small>{bar.name}</small>
        </div>
      ))}
    </div>
  );
}

function AreaChart() {
  return (
    <svg className="vh-area" viewBox="0 0 180 72" aria-hidden="true">
      <defs>
        <linearGradient id="vh-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 56C22 52 34 38 52 40s28-20 46-16 28-16 82-16v64H0Z" fill="url(#vh-area-fill)" />
      <path d="M0 56C22 52 34 38 52 40s28-20 46-16 28-16 82-16" fill="none" stroke="#c084fc" strokeWidth="2.2" />
    </svg>
  );
}

function liveFeatured(home) {
  const rows = (Array.isArray(home?.projects) ? home.projects : []).filter(project => cleanTicker(project.title));
  if (!rows.length) return null;
  return rows.slice(0, 3).map((project, index) => ({
    mark: cleanTicker(project.title).slice(0, 1).toUpperCase(),
    tone: ["purple", "green", "amber"][index] || "purple",
    name: project.title,
    place: [Array.isArray(project.tags) ? project.tags[0] : "", project.author?.country].filter(Boolean).join(" · ") || "VIBR",
    copy: cleanTicker(project.description) || "A project from the VIBR community.",
    pills: (Array.isArray(project.tags) ? project.tags.slice(0, 2) : []).map((tag, pillIndex) => [tag, pillIndex ? "line" : "purple"]),
    image: project.image_url || "",
    page: "feed"
  })).map(card => ({ ...card, pills: card.pills.length ? card.pills : [["Live", "green"]] }));
}

function liveOpportunities(home) {
  const rows = (Array.isArray(home?.opportunities) ? home.opportunities : []).filter(item => cleanTicker(item.displayTitle));
  if (!rows.length) return null;
  return rows.slice(0, 4).map(item => ({
    icon: /collab/i.test(item.kind || "") ? "users" : /challenge|grant/i.test(item.kind || "") ? "bolt" : "layers",
    title: item.displayTitle,
    copy: cleanTicker(item.description) || item.detail || "Open on VIBR",
    pill: item.kind || "Open",
    page: item.page || "bounties"
  }));
}

function livePeople(home) {
  const source = Array.isArray(home?.discover?.recentPeople) && home.discover.recentPeople.length
    ? home.discover.recentPeople
    : (Array.isArray(home?.builders) ? home.builders : []);
  const rows = source.filter(person => cleanTicker(person.name || person.full_name || person.username));
  if (!rows.length) return null;
  return rows.slice(0, 4).map((person, index) => ({
    id: person.id || "person-" + index,
    name: person.name || person.full_name || person.username,
    role: person.country || person.rank || "Builder",
    photo: PEOPLE_ROWS[index]?.photo || "photo-1",
    avatar: BUILDERS[index]?.avatar || "avatar-timi",
    avatar_url: person.avatar_url || ""
  }));
}

function donutFrom(home) {
  const rows = Array.isArray(home?.discover?.sectors) ? home.discover.sectors : [];
  const counted = rows.filter(row => positive(row.count));
  if (!counted.length) return DONUT;
  const total = counted.reduce((sum, row) => sum + row.count, 0);
  const colors = ["#a855f7", "#60a5fa", "#f472b6", "#4ade80", "#c084fc", "#6b7280"];
  return counted.slice(0, 6).map((row, index) => ({
    name: row.name,
    pct: Math.max(1, Math.round(row.count / total * 100)),
    color: colors[index % colors.length]
  }));
}

function segmentsFor(items) {
  const radius = 34;
  const circ = 2 * Math.PI * radius;
  let cursor = 0;
  return items.map(segment => {
    const length = (segment.pct / 100) * circ;
    const drawn = { ...segment, radius, dash: length + " " + (circ - length), offset: -cursor };
    cursor += length;
    return drawn;
  });
}

const HEADLINE_WORDS = ["thing", "startup", "founder", "idea", "unicorn", "investor", "innovation", "product", "breakthrough", "success story"];

function HeroHeadline({ reduceMotion, onReady }) {
  const [typed, setTyped] = useState(reduceMotion ? HEADLINE_WORDS[0] : HEADLINE_WORDS[0].slice(0, 1));
  useEffect(() => {
    if (reduceMotion) {
      setTyped(HEADLINE_WORDS[0]);
      onReady();
      return undefined;
    }
    let cancelled = false;
    let word = 0;
    let index = 1;
    let mode = "type";
    let timer = 0;
    let revealed = false;
    const step = () => {
      if (cancelled) return;
      if (document.hidden) {
        timer = window.setTimeout(step, 300);
        return;
      }
      const current = HEADLINE_WORDS[word];
      if (mode === "type") {
        index += 1;
        setTyped(current.slice(0, index));
        if (index >= current.length) {
          mode = "hold";
          if (!revealed) {
            revealed = true;
            onReady();
          }
          timer = window.setTimeout(step, 2200);
          return;
        }
        timer = window.setTimeout(step, 35 + Math.round(Math.random() * 20));
        return;
      }
      if (mode === "hold") {
        mode = "delete";
        timer = window.setTimeout(step, 30);
        return;
      }
      if (index <= 1) {
        word = (word + 1) % HEADLINE_WORDS.length;
        index = 1;
        mode = "type";
        setTyped(HEADLINE_WORDS[word].slice(0, 1));
        timer = window.setTimeout(step, 140);
        return;
      }
      index -= 1;
      setTyped(current.slice(0, index));
      timer = window.setTimeout(step, 26);
    };
    timer = window.setTimeout(step, 240);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reduceMotion, onReady]);
  return (
    <h1 id="vh-headline" aria-label="Africa’s next big thing starts on VIBR.">
      <span className="vh-headline-visual" aria-hidden="true">
        <span className="vh-hl-line">Africa’s next big</span>
        <span className="vh-hl-line"><span className="vh-rotator-word">{typed || "thing"}</span>{reduceMotion ? null : <i className="vh-headline-caret" />}<span> starts on</span></span>
        <span className="vh-hl-line">VIBR.</span>
      </span>
    </h1>
  );
}

function DataBands({ go, searchFor, tab, setTab, startups, investors, builders, funding, featured, opportunities, people, donut }) {
  const focus = (name) => (tab === name ? " is-hot" : "");
  return (
    <>
      <section className="vh-band vh-insights" aria-labelledby="vh-insight-title">
        <div className="vh-wrap">
          <div className="vh-insight-head">
            <div>
              <p className="vh-kicker">DISCOVER</p>
              <h2 id="vh-insight-title">Explore African startup data</h2>
              <p className="vh-lede">Browse {formatInt(startups)} African startups by sector, investor, funding round and founder.</p>
            </div>
            <div className="vh-tabs" role="tablist" aria-label="Startup data">
              {INSIGHT_TABS.map(name => (
                <button key={name} type="button" role="tab" aria-selected={tab === name} className={tab === name ? "is-active" : ""} onClick={() => setTab(name)}>{name}</button>
              ))}
            </div>
          </div>
          <div className="vh-insight-grid">
            <article className={"vh-data-card" + focus("Startups")}>
              <p>STARTUPS</p>
              <strong>{formatInt(startups)} <em>+8.4%</em></strong>
              <AfricaDots />
              <small>Nigeria, South Africa and Kenya host 52% of listed startups.</small>
              <button type="button" onClick={() => go("feed")}>Browse by country <Icon name="arrow" size={14} /></button>
            </article>
            <article className="vh-data-card">
              <p>SECTORS</p>
              <Donut items={donut} />
              <small>SaaS leads the 6 tracked sectors this year.</small>
              <button type="button" onClick={() => searchFor("sector")}>Browse by sector <Icon name="arrow" size={14} /></button>
            </article>
            <article className={"vh-data-card" + focus("Investors")}>
              <p>INVESTORS</p>
              <strong>{formatInt(investors)} <em>+5.6%</em></strong>
              <Bars />
              <small>Angels made up 47% of investors in a round this year.</small>
              <button type="button" onClick={() => go("companies")}>Browse investors <Icon name="arrow" size={14} /></button>
            </article>
            <article className={"vh-data-card" + focus("Funding")}>
              <p>FUNDING</p>
              <strong>{funding}</strong>
              <span className="vh-data-note">Total funding tracked</span>
              <AreaChart />
              <small>WIOCC closed this year’s largest round, $300M.</small>
              <button type="button" onClick={() => searchFor("funding")}>See all rounds <Icon name="arrow" size={14} /></button>
            </article>
            <article className={"vh-data-card" + focus("People")}>
              <p>PEOPLE</p>
              <strong>{formatInt(builders)} <em>+6.8%</em></strong>
              <ul className="vh-people-rows">
                {people.map(person => (
                  <li key={person.name}>
                    {person.avatar_url ? <img src={person.avatar_url} alt="" width={64} height={64} /> : <HdImage name={person.photo} alt="" width={64} height={64} />}
                    <span><b>{person.name}</b><small>{person.role}</small></span>
                  </li>
                ))}
              </ul>
              <small>1,876 people joined this month.</small>
              <button type="button" onClick={() => go("leaderboard")}>Browse people <Icon name="arrow" size={14} /></button>
            </article>
          </div>
        </div>
      </section>

      <section className="vh-band" aria-label="Opportunities">
        <div className="vh-wrap">
          <div className="vh-opp-card">
            <p className="vh-kicker">OPPORTUNITIES</p>
            <h2>Find your next opportunity</h2>
            <p className="vh-lede">Funding, partnerships, talent, programs and more.</p>
            <div className="vh-opp-list">
              {opportunities.map(item => (
                <button type="button" key={item.title} onClick={() => go(item.page)}>
                  <Icon name={item.icon} size={18} />
                  <span><strong>{item.title}</strong><small>{item.copy}</small></span>
                  <em>{item.pill}</em>
                </button>
              ))}
            </div>
            <button type="button" className="vh-join" onClick={() => go("bounties")}><ArrowLabel>Explore all opportunities</ArrowLabel></button>
          </div>
        </div>
      </section>
    </>
  );
}

function EcosystemBand({ go }) {
  return (
    <section className="vh-band vh-ecosystem-band" id="vh-resources" aria-labelledby="vh-ecosystem-title">
      <div className="vh-wrap vh-ecosystem-grid">
        <article className="vh-ecosystem">
          <div>
            <h2 id="vh-ecosystem-title">Be part of Africa’s builder ecosystem.</h2>
            <p>Join VIBR today to showcase your work, meet collaborators, find opportunities and grow across Africa.</p>
            <button type="button" className="vh-join vh-join-lg" onClick={() => go("account-signup")}><ArrowLabel>Join VIBR</ArrowLabel></button>
          </div>
          <picture className="vh-ecosystem-art">
            <source type="image/avif" srcSet="/home/flagship/cta-woman-1x.avif 1x, /home/flagship/cta-woman-2x.avif 2x" />
            <source type="image/webp" srcSet="/home/flagship/cta-woman-1x.webp 1x, /home/flagship/cta-woman-2x.webp 2x" />
            <img src="/home/flagship/cta-woman-2x.webp" alt="African builder wearing headphones" width={768} height={1024} decoding="async" />
          </picture>
        </article>
        <article className="vh-learn">
          <div className="vh-block-head">
            <div>
              <h2>Learn, grow and build faster.</h2>
              <p className="vh-lede">Resources, events and opportunities to help you build and scale in Africa.</p>
            </div>
            <button type="button" className="vh-text-link" onClick={() => go("hackathons")}><ArrowLabel>View all resources</ArrowLabel></button>
          </div>
          <div className="vh-learn-grid">
            {LEARN.map(item => (
              <button type="button" key={item.title} onClick={() => go(item.page)}>
                <Icon name={item.icon} size={18} />
                <strong>{item.title}</strong>
                <small>{item.copy}</small>
              </button>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

export default function LandingPage({ navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [home, setHome] = useState(null);
  const [pulse, setPulse] = useState(null);
  const [selected, setSelected] = useState("timi");
  const [insightTab, setInsightTab] = useState("Overview");
  const [email, setEmail] = useState("");
  const [loopNote, setLoopNote] = useState("");
  const [heroQuery, setHeroQuery] = useState("");
  const [ghost, setGhost] = useState(SEARCH_PHRASES[0]);
  const [searchLive, setSearchLive] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [headlineReady, setHeadlineReady] = useState(false);
  const markHeadlineReady = useCallback(() => setHeadlineReady(true), []);
  const searchRef = useRef(null);

  const go = (page) => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (typeof navigate === "function") navigate(page);
  };

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(motion.matches);
    apply();
    motion.addEventListener("change", apply);
    return () => motion.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion || !searchLive || heroQuery) {
      if (reduceMotion) setGhost(SEARCH_PHRASES[0]);
      return undefined;
    }
    let phrase = 0;
    let index = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const current = SEARCH_PHRASES[phrase];
      if (!deleting) {
        index += 1;
        setGhost(current.slice(0, index));
        if (index >= current.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1400);
          return;
        }
        timer = window.setTimeout(tick, 46);
        return;
      }
      index -= 1;
      setGhost(current.slice(0, Math.max(index, 0)));
      if (index <= 0) {
        deleting = false;
        phrase = (phrase + 1) % SEARCH_PHRASES.length;
        timer = window.setTimeout(tick, 280);
        return;
      }
      timer = window.setTimeout(tick, 26);
    };
    timer = window.setTimeout(tick, 360);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, searchLive, heroQuery]);

  useEffect(() => {
    document.body.classList.add("vh-flagship-on");
    const theme = document.querySelector('meta[name="theme-color"]');
    const previousTheme = theme ? theme.getAttribute("content") : null;
    if (theme) theme.setAttribute("content", "#07060e");
    return () => {
      document.body.classList.remove("vh-flagship-on");
      if (theme && previousTheme) theme.setAttribute("content", previousTheme);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const load = () => {
      Promise.all([
        fetch("/api/homepage").then(response => response.ok ? response.json() : null).catch(() => null),
        fetch("/api/market-pulse").then(response => response.ok ? response.json() : null).catch(() => null),
      ]).then(([homepage, market]) => {
        if (!active) return;
        setHome(homepage);
        setPulse(market);
      });
    };
    load();
    const timer = window.setInterval(load, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const startups = positive(home?.stats?.projects) ?? 12910;
  const investors = positive(home?.discover?.investors) ?? 2470;
  const builders = positive(home?.stats?.builders) ?? positive(home?.discover?.people) ?? 58430;
  const countries = positive(home?.stats?.countries) ?? 51;
  const fundingValue = positive(home?.discover?.funding?.amount ?? home?.stats?.funding);
  const funding = fundingValue == null ? "$7.8B" : formatFunding(fundingValue);
  const growth = formatGrowth(home?.stats?.growth);
  const plusLabel = formatPlus(home?.stats?.builders);
  const ticker = tickerItems(home, pulse);
  const featuredCards = liveFeatured(home) || FEATURED;
  const opportunityCards = liveOpportunities(home) || OPPORTUNITIES;
  const peopleCards = livePeople(home) || PEOPLE_ROWS.map((person, index) => ({ ...person, id: person.name, avatar: BUILDERS[index].avatar }));
  const sectorDonut = donutFrom(home);
  const stats = [
    { icon: "users", value: formatInt(startups), label: "Startups" },
    { icon: "layers", value: formatInt(investors), label: "Investors" },
    { icon: "bolt", value: funding, label: "Funding tracked" },
    { icon: "users", value: formatInt(builders), label: "Builders" },
    { icon: "pin", value: formatInt(countries), label: "African countries" },
    { icon: "refresh", value: growth, label: "Network growth" },
  ];

  const searchFor = (term) => {
    const value = String(term || "").trim();
    if (value) {
      try { sessionStorage.setItem("vibr-search-q", value); } catch (error) { /* storage can be blocked */ }
    }
    go("search");
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const field = event.currentTarget.querySelector("input");
    searchFor(field && field.value ? field.value : "");
  };

  const stopHeroSearch = () => setSearchLive(false);

  const scrollToId = (id) => {
    setMenuOpen(false);
    const node = document.getElementById(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusLoop = () => {
    const field = document.getElementById("vh-loop-email");
    if (field) field.focus();
  };

  const submitLoop = async (event) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setLoopNote("Enter a valid email.");
      return;
    }
    setLoopNote("Saving…");
    const result = await subscribeNewsletter(value);
    if (result.ok) {
      setLoopNote("Thanks. You’re on the list.");
      setEmail("");
      return;
    }
    setLoopNote(result.message);
  };

  const footerGo = (link) => {
    if (link.scroll) scrollToId(link.scroll);
    else if (link.action === "contact") focusLoop();
    else if (link.action === "top") window.scrollTo({ top: 0, behavior: "smooth" });
    else go(link.page);
  };

  const footerColumns = [
    { title: "Explore", links: [
      { label: "Startups", page: "feed" },
      { label: "Projects", page: "feed" },
      { label: "People", page: "leaderboard" },
      { label: "Sectors", page: "feed" },
    ]},
    { title: "Opportunities", links: [
      { label: "Jobs & Grants", page: "bounties" },
      { label: "Collaborations", page: "collabs" },
      { label: "Challenges", page: "hackathons" },
      { label: "For Companies", page: "companies" },
    ]},
    { title: "Resources", links: [
      { label: "Guides", scroll: "vh-resources" },
      { label: "Founder Stories", scroll: "vh-resources" },
      { label: "Insights", scroll: "vh-resources" },
      { label: "News", page: "community" },
    ]},
    { title: "Company", links: [
      { label: "About VIBR", action: "top" },
      { label: "Contact", action: "contact" },
      { label: "Community Guidelines", page: "community" },
    ]},
  ];

  return (
    <div className="vh-flagship">
      <div className="vh-grain" aria-hidden="true" />
      <header className="vh-header">
        <div className="vh-wrap vh-header-inner">
          <button type="button" className="vh-wordmark" onClick={() => go("landing")} aria-label="VIBR home"><Wordmark /></button>
          <nav id="vh-nav" className={menuOpen ? "vh-nav is-open" : "vh-nav"} aria-label="Main">
            {NAV.map(([label, page]) => (
              <button key={label} type="button" onClick={() => go(page)}>{label}</button>
            ))}
            <button type="button" className="vh-nav-mobile" onClick={() => go("account-login")}>Sign in</button>
            <button type="button" className="vh-nav-mobile vh-nav-mobile-join" onClick={() => go("account-signup")}><ArrowLabel>Join VIBR</ArrowLabel></button>
          </nav>
          <div className="vh-header-actions">
            <button type="button" className="vh-icon-button" aria-label="Search VIBR" aria-expanded={searchOpen} onClick={() => { setSearchOpen(open => !open); setMenuOpen(false); }}>
              <Icon name="search" size={18} />
            </button>
            <button type="button" className="vh-signin" onClick={() => go("account-login")}>Sign in</button>
            <button type="button" className="vh-join" onClick={() => go("account-signup")}><ArrowLabel>Join VIBR</ArrowLabel></button>
            <button type="button" className="vh-menu" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="vh-nav" onClick={() => setMenuOpen(open => !open)}>
              <Icon name={menuOpen ? "close" : "menu"} size={20} />
            </button>
          </div>
        </div>
        {searchOpen && (
          <form className="vh-search-pop" role="search" onSubmit={submitSearch}>
            <label className="vh-sr" htmlFor="vh-search">Search VIBR</label>
            <input id="vh-search" ref={searchRef} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search people, projects, skills" />
            <button type="submit">Search</button>
          </form>
        )}
      </header>

      <main id="main-content">
        <section className="vh-hero" aria-labelledby="vh-headline">
          <Globe />
          <div className="vh-pulse">
            <span className="vh-pulse-brand"><Icon name="bolt" size={15} /> VIBR LIVE PULSE</span>
            <span className="vh-live"><i /> LIVE - UPDATING</span>
            <span className="vh-pulse-rule" aria-hidden="true" />
            <div className="vh-ticker" aria-hidden="true">
              <div className="vh-ticker-track">
                {[0, 1].map(copy => (
                  <div className="vh-ticker-group" key={copy}>
                    {ticker.map((item, index) => (
                      <span className="vh-tick" key={copy + "-" + item.text}>
                        {(index > 0 || copy > 0) ? <span className="vh-tick-dot">·</span> : null}
                        <Icon name={item.icon} size={14} />
                        {item.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <span className="vh-pulse-more">+12 more</span>
          </div>
          <p className="vh-sr">Live updates: {ticker.map(item => item.text).join(". ")}</p>
          <div className="vh-hero-grid">
            <div className={"vh-hero-copy" + (headlineReady || reduceMotion ? " is-ready" : "")}>
              <p className="vh-hero-pill"><Icon name="bolt" size={14} /> The African Builders Network</p>
              <HeroHeadline reduceMotion={reduceMotion} onReady={markHeadlineReady} />
              <p className="vh-lede">A community for African builders, creators, startups and investors. Discover people, projects, opportunities and build what matters.</p>
              <form className="vh-hero-search" role="search" onSubmit={submitSearch}>
                <Icon name="search" size={16} />
                <span className="vh-hero-search-field">
                  <label className="vh-sr" htmlFor="vh-hero-search">Search VIBR</label>
                  <input id="vh-hero-search" value={heroQuery} onChange={event => { setHeroQuery(event.target.value); stopHeroSearch(); }} onFocus={stopHeroSearch} />
                  {!heroQuery ? <span className="vh-hero-search-ghost" aria-hidden="true">{ghost}{searchLive && !reduceMotion ? <i className="vh-caret" /> : null}</span> : null}
                </span>
                <button type="submit" className="vh-search-go"><ArrowLabel>Search</ArrowLabel></button>
              </form>
              <p className="vh-interest">
                <span>Explore by interest:</span>
                {TOPICS.map(topic => (
                  <button type="button" key={topic} onClick={() => { setHeroQuery(topic); stopHeroSearch(); searchFor(topic); }}>{topic}</button>
                ))}
              </p>
              <div className="vh-hero-actions">
                <button type="button" className="vh-join vh-join-lg" onClick={() => go("account-signup")}><ArrowLabel>Join the community</ArrowLabel></button>
                <button type="button" className="vh-text-link" onClick={() => go("feed")}><ArrowLabel>Explore VIBR</ArrowLabel></button>
              </div>
              <div className="vh-trust">
                <p>Trusted by African builders</p>
                <Logos />
              </div>
            </div>
            <div className="vh-hero-aside">
              <div className="vh-stats" aria-label="VIBR network stats">
                {stats.map(stat => (
                  <article className="vh-stat" key={stat.label}>
                    <Icon name={stat.icon} size={22} />
                    <strong>{stat.value}</strong>
                    <small>{stat.label}</small>
                  </article>
                ))}
              </div>
            </div>
            <div className="vh-character">
              <HdImage name="hero" priority alt="VIBR character, a young African builder in purple headphones and a black hoodie" width={688} height={1126} />
            </div>
          </div>
        </section>

        <section className="vh-band" aria-labelledby="vh-discover-title">
          <div className="vh-wrap">
            <div className="vh-block-head">
              <div>
                <p className="vh-kicker">EXPLORE VIBR</p>
                <h2 id="vh-discover-title">Discover by interest</h2>
                <p className="vh-lede">Find startups, people and opportunities across Africa’s fastest growing sectors.</p>
              </div>
              <button type="button" className="vh-soft-pill" onClick={() => go("feed")}><ArrowLabel>Explore all sectors</ArrowLabel></button>
            </div>
            <div className="vh-sectors">
              {SECTORS.map(sector => (
                <button type="button" className={"vh-sector tone-" + sector.tone} key={sector.name} onClick={() => searchFor(sector.name)}>
                  <Icon name={sector.icon} size={26} />
                  <strong>{sector.name}</strong>
                  <small>{formatInt(sectorCount(home?.discover?.sectors, sector))} projects</small>
                </button>
              ))}
            </div>
          </div>
        </section>

        <DataBands go={go} searchFor={searchFor} tab={insightTab} setTab={setInsightTab} startups={startups} investors={investors} builders={builders} funding={funding} featured={featuredCards} opportunities={opportunityCards} people={peopleCards} donut={sectorDonut} />

        <section className="vh-band vh-band-last" aria-label="Featured projects and builders">
          <div className="vh-wrap vh-split">
            <div>
              <div className="vh-block-head vh-block-head-link">
                <div>
                  <p className="vh-kicker">FEATURED PROJECTS</p>
                  <div className="vh-title-row">
                    <h2>African projects to watch</h2>
                    <button type="button" className="vh-text-link" onClick={() => go("feed")}><ArrowLabel>View all projects</ArrowLabel></button>
                  </div>
                  <p className="vh-lede">High-potential startups, products and ideas from across Africa.</p>
                </div>
              </div>
              <div className="vh-projects">
                {home?.projects?.length ? featuredCards.map(project => (
                  <button type="button" className="vh-project" key={project.name} onClick={() => go("feed")}>
                    <span className={"vh-mark" + (project.tone === "green" ? " is-green" : project.tone === "amber" ? " is-blue" : "")}>{project.mark}</span>
                    <strong>{project.name}</strong>
                    <small>{project.copy}</small>
                    <span className="vh-project-meta">{project.place}</span>
                  </button>
                )) : null}
                {!home?.projects?.length && <button type="button" className="vh-project vh-project-feature" onClick={() => go("feed")}>
                  <span className="vh-project-copy">
                    <span className="vh-mark">Z</span>
                    <strong>ZuriPay</strong>
                    <small>Payments infrastructure for African businesses.</small>
                    <span className="vh-project-meta"><i>Fintech</i><Flag code="ng" /> Nigeria</span>
                  </span>
                  <HdImage className="vh-project-photo" name="zuri" alt="ZuriPay founder, a young African woman with locs and glasses" width={738} height={1090} />
                  <span className="vh-project-go" aria-hidden="true"><Icon name="arrow" size={14} /></span>
                </button>}
                {!home?.projects?.length && <button type="button" className="vh-project" onClick={() => go("feed")}>
                  <span className="vh-mark is-green"><Icon name="chart" size={18} /></span>
                  <strong>Mino Markets</strong>
                  <small>Kenyan prediction markets platform.</small>
                  <span className="vh-project-meta"><Flag code="ke" /> Kenya</span>
                </button>}
                {!home?.projects?.length && <button type="button" className="vh-project" onClick={() => go("feed")}>
                  <span className="vh-mark is-blue"><Icon name="book" size={18} /></span>
                  <strong>Ivywell School</strong>
                  <small>Online school for African learners.</small>
                  <span className="vh-project-meta"><Flag code="gh" /> Ghana</span>
                </button>}
              </div>
            </div>

            <div className="vh-people">
              <p className="vh-kicker">THE PEOPLE</p>
              <h2>Meet African builders</h2>
              <p className="vh-lede">Founders, creators, investors and operators building across the continent.</p>
              <div className="vh-people-grid">
                {BUILDERS.map(person => (
                  <button type="button" key={person.id} className={selected === person.id ? "vh-person is-selected" : "vh-person"} aria-pressed={selected === person.id} onClick={() => setSelected(person.id)}>
                    <span className="vh-person-frame">
                      <HdImage name={person.avatar} alt="" width={1024} height={1024} />
                    </span>
                    <span className="vh-person-name">{person.name} <Verified /></span>
                    <span className="vh-person-role">{person.role}</span>
                  </button>
                ))}
              </div>
              <div className="vh-photo-row">
                {BUILDERS.map(person => (
                  <button type="button" key={person.id + "-photo"} className={selected === person.id ? "vh-photo-ring is-selected" : "vh-photo-ring"} onClick={() => setSelected(person.id)} aria-label={person.name + ", real photo"}>
                    <HdImage name={person.photo} alt="" width={512} height={512} />
                  </button>
                ))}
                <button type="button" className="vh-more-count" onClick={() => go("leaderboard")} aria-label="More builders"><b>{plusLabel}</b><small>More builders</small></button>
              </div>
              <button type="button" className="vh-soft-pill vh-people-cta" onClick={() => go("leaderboard")}><ArrowLabel>Explore people</ArrowLabel></button>
            </div>
          </div>
        </section>
        <EcosystemBand go={go} />
      </main>

      <footer className="vh-footer">
        <div className="vh-wrap vh-footer-top">
          <div className="vh-footer-brand">
            <button type="button" className="vh-wordmark vh-wordmark-lg" onClick={() => go("landing")} aria-label="VIBR home"><Wordmark /></button>
            <strong>The African Builders Network</strong>
            <p>Build boldly. Find your people. Move Africa forward.</p>
            <div className="vh-footer-avatars">
              {BUILDERS.map(person => (
                <span className="vh-footer-avatar" key={person.id}>
                  <HdImage name={person.avatar} alt="" width={320} height={420} priority />
                </span>
              ))}
            </div>
            <div className="vh-footer-photos">
              {BUILDERS.map(person => (
                <span className="vh-photo-ring" key={person.id}>
                  <HdImage name={person.photo} alt="" width={256} height={256} priority />
                </span>
              ))}
              <button type="button" className="vh-more-count" onClick={() => go("leaderboard")}>{plusLabel}</button>
            </div>
          </div>
          <div className="vh-footer-cols">
            {footerColumns.map(column => (
              <div key={column.title}>
                <strong>{column.title}</strong>
                {column.links.map(link => (
                  <button type="button" key={link.label} onClick={() => footerGo(link)}>{link.label}</button>
                ))}
              </div>
            ))}
          </div>
          <div className="vh-footer-news">
            <h2>Stay in the loop</h2>
            <p>Get the latest opportunities, launches and builder stories from across Africa.</p>
            <form className="vh-loop" noValidate onSubmit={submitLoop}>
              <label className="vh-sr" htmlFor="vh-loop-email">Email address</label>
              <input id="vh-loop-email" type="email" inputMode="email" autoComplete="email" placeholder="Enter your email" value={email} onChange={event => { setEmail(event.target.value); setLoopNote(""); }} />
              <button type="submit" aria-label="Join the list"><Icon name="arrow" size={16} /></button>
            </form>
            {loopNote ? <p className="vh-loop-note" role="status">{loopNote}</p> : null}
            <div className="vh-socials">
              {["X", "LinkedIn", "YouTube", "Instagram", "TikTok"].map(name => (
                <a key={name} href="https://vibr.africa" target="_blank" rel="noreferrer" aria-label={"VIBR on " + name}><SocialIcon name={name} /></a>
              ))}
            </div>
          </div>
        </div>
        <GiantWordmark />
        <WalkerParade />
        <div className="vh-wrap vh-legal">
          <span>© {new Date().getFullYear()} VIBR. All rights reserved.</span>
          <div className="vh-legal-links">
            <button type="button" onClick={() => go("community")}>Privacy</button>
            <button type="button" onClick={() => go("community")}>Terms</button>
            <button type="button" onClick={() => go("community")}>Guidelines</button>
          </div>
          <em>Built for Africa’s builders.</em>
        </div>
      </footer>
    </div>
  );
}
