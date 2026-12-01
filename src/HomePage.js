import { useEffect, useRef, useState } from "react";
import "./HomeFlagship.css";

const NAV = [
  ["Explore", "feed"],
  ["Projects", "feed"],
  ["People", "leaderboard"],
  ["Opportunities", "bounties"],
  ["Resources", "hackathons"],
];

const TICKER_FALLBACK = [
  "New project: ZuriPay",
  "New builder joined",
  "Funding: $300K Seed",
];

const SECTORS = [
  { name: "AI & Data", fallback: 1420, icon: "users", tone: "purple", keys: ["ai & data", "ai"] },
  { name: "Fintech", fallback: 1980, icon: "layers", tone: "purple", keys: ["fintech"] },
  { name: "HealthTech", fallback: 970, icon: "heart", tone: "pink", keys: ["healthtech", "health"] },
  { name: "EdTech", fallback: 720, icon: "cap", tone: "purple", keys: ["edtech", "education"] },
  { name: "Climate", fallback: 540, icon: "sprout", tone: "green", keys: ["climate", "climatetech"] },
  { name: "SaaS", fallback: 1120, icon: "cubes", tone: "purple", keys: ["saas"] },
];

const BUILDERS = [
  { id: "timi", name: "Timi O.", role: "Founder", avatar: "avatar-timi", photo: "photo-timi", pattern: /^timi(\b|[\s._-]|$)/i },
  { id: "ada", name: "Ada K.", role: "Product", avatar: "avatar-ada", photo: "photo-ada", pattern: /^ada(\b|[\s._-]|$)/i },
  { id: "musa", name: "Musa B.", role: "Investor", avatar: "avatar-musa", photo: "photo-musa", pattern: /^musa(\b|[\s._-]|$)/i },
  { id: "nana", name: "Nana A.", role: "Designer", avatar: "avatar-nana", photo: "photo-nana", pattern: /^nana(\b|[\s._-]|$)/i },
];

const STORIES = [
  { id: "signal", image: "story-signal", tag: "Insight", tone: "insight", title: "The State of African Startups in 2026", time: "5 min read", alt: "Purple night mountain with a glowing antenna on the summit" },
  { id: "paycrest", image: "story-paycrest", tag: "Founder Story", tone: "founder", title: "How Paycrest Scaled Across 5 Countries", time: "7 min read", alt: "African founder wearing glasses and a blue shirt" },
  { id: "guide", image: "story-guide", tag: "Guide", tone: "guide", title: "The Builder’s Checklist for Launching in Public", time: "4 min read", alt: "African founder working on a laptop in purple light" },
  { id: "market", image: "story-market", tag: "Market Insight", tone: "market", title: "Five African Markets Where Seed Rounds Are Accelerating", time: "6 min read", alt: "West African city skyline at dusk" },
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

function photoPools(home) {
  const pools = [];
  if (Array.isArray(home?.showcasePhotos)) pools.push(...home.showcasePhotos);
  if (Array.isArray(home?.builders)) {
    home.builders.forEach(person => pools.push({
      name: person.full_name || person.username || "",
      username: person.username || "",
      avatar_url: person.avatar_url || "",
    }));
  }
  if (Array.isArray(home?.discover?.recentPeople)) pools.push(...home.discover.recentPeople);
  return pools;
}

function matchPhoto(pools, pattern) {
  const person = pools.find(entry => pattern.test(String(entry?.name || entry?.full_name || "").trim()) || pattern.test(String(entry?.username || "").trim()));
  const url = String(person?.avatar_url || "").trim();
  if (!url || url === "null" || url === "undefined") return "";
  return url;
}

function tickerItems(home, pulse) {
  const items = [];
  const push = (value) => {
    const clean = cleanTicker(value);
    if (clean && !items.includes(clean)) items.push(clean);
  };
  (Array.isArray(pulse?.tickerItems) ? pulse.tickerItems : []).forEach(item => {
    if (item?.type === "market") {
      if (positive(item.price) == null) return;
      push(item.label || item.symbol);
      return;
    }
    if (item?.type === "projects" || item?.type === "bounties" || item?.type === "collaborations") {
      const title = cleanTicker(item.title);
      if (title) push(item.type === "projects" ? "New project: " + title : title);
      return;
    }
    if (item?.type === "builders") {
      push("New builder joined");
      return;
    }
    push(item?.title);
  });
  if (!items.length) {
    (Array.isArray(home?.projects) ? home.projects : []).slice(0, 4).forEach(project => {
      const title = cleanTicker(project.title);
      if (title) push("New project: " + title);
    });
  }
  return items.length ? items.slice(0, 8) : TICKER_FALLBACK;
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
      <img src={base + "-2x.webp"} alt={alt} width={width} height={height} loading={priority ? "eager" : "lazy"} decoding="async" />
    </picture>
  );
}

function RealPhoto({ src, name, alt }) {
  const [failed, setFailed] = useState(!src);
  useEffect(() => { setFailed(!src); }, [src]);
  if (failed) return <HdImage name={name} alt={alt} width={512} height={512} />;
  return <img src={src} alt={alt} width={512} height={512} referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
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
      <svg className="vh-logo" viewBox="0 0 78 28" role="img" aria-label="aws"><text x="2" y="16" fill="currentColor">aws</text><path d="M8 19c10 7 36 7 50-2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /><path d="M52 14.5 60 18l-6 4.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <svg className="vh-logo vh-logo-google" viewBox="0 0 92 28" role="img" aria-label="Google"><text x="0" y="18" fill="currentColor">Google</text></svg>
      <svg className="vh-logo vh-logo-ms" viewBox="0 0 132 28" role="img" aria-label="Microsoft"><rect x="0" y="4" width="8" height="8" fill="currentColor" /><rect x="10" y="4" width="8" height="8" fill="currentColor" /><rect x="0" y="14" width="8" height="8" fill="currentColor" /><rect x="10" y="14" width="8" height="8" fill="currentColor" /><text x="24" y="18" fill="currentColor">Microsoft</text></svg>
      <svg className="vh-logo vh-logo-wave" viewBox="0 0 148 28" role="img" aria-label="Flutterwave"><path d="M2 16c3-5 6-5 9 0s6 5 9 0 6-5 9 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><text x="34" y="18" fill="currentColor">Flutterwave</text></svg>
    </div>
  );
}

function Globe() {
  return (
    <svg className="vh-globe" viewBox="0 0 640 640" aria-hidden="true">
      <defs>
        <radialGradient id="vh-globe-shade" cx="42%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F5E9FF" stopOpacity=".95" />
          <stop offset="16%" stopColor="#D8B4FE" stopOpacity=".8" />
          <stop offset="40%" stopColor="#7C3AED" stopOpacity=".55" />
          <stop offset="68%" stopColor="#3B0764" stopOpacity=".42" />
          <stop offset="100%" stopColor="#14081F" stopOpacity=".05" />
        </radialGradient>
        <filter id="vh-globe-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <clipPath id="vh-sphere"><circle cx="330" cy="300" r="214" /></clipPath>
        <clipPath id="vh-africa">
          <path d="M250 118c18-16 42-18 58-6 14-10 36-8 48 8 16 6 28 22 26 40 18 8 28 26 20 44 16 14 14 34 2 48 12 20 6 40-10 52 8 22 2 46-16 60-6 22-18 40-28 58-14 16-34 18-46 4-8-16-18-34-30-46-16-10-34-22-40-40-14-8-28-28-24-48-12-14-8-36 8-48-6-20 4-40 22-50 4-18 18-30 38-26z" />
        </clipPath>
        <pattern id="vh-dots" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.25" fill="#F4E8FF" />
        </pattern>
        <pattern id="vh-dots-dim" width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="1.4" cy="1.4" r=".7" fill="#C4B5FD" />
        </pattern>
      </defs>
      <ellipse cx="330" cy="318" rx="250" ry="86" fill="none" stroke="#A78BFA" strokeOpacity=".28" transform="rotate(-18 330 318)" />
      <circle cx="330" cy="300" r="236" fill="#7C3AED" opacity=".22" filter="url(#vh-globe-glow)" />
      <circle cx="330" cy="300" r="214" fill="url(#vh-globe-shade)" />
      <g clipPath="url(#vh-sphere)" fill="none" stroke="#E9D5FF" strokeOpacity=".28" strokeWidth="1.1">
        <ellipse cx="330" cy="300" rx="214" ry="48" />
        <ellipse cx="330" cy="300" rx="214" ry="110" />
        <ellipse cx="330" cy="300" rx="214" ry="168" />
        <ellipse cx="330" cy="250" rx="180" ry="36" />
        <ellipse cx="330" cy="360" rx="176" ry="34" />
        <ellipse cx="330" cy="300" rx="54" ry="214" />
        <ellipse cx="330" cy="300" rx="112" ry="214" />
        <ellipse cx="330" cy="300" rx="168" ry="214" />
        <path d="M116 300h428M330 86v428" />
      </g>
      <g clipPath="url(#vh-sphere)">
        <rect x="90" y="70" width="480" height="460" fill="url(#vh-dots-dim)" opacity=".55" />
      </g>
      <g clipPath="url(#vh-africa)">
        <rect x="180" y="90" width="220" height="280" fill="url(#vh-dots)" />
      </g>
      <circle cx="330" cy="300" r="214" fill="none" stroke="#F5E9FF" strokeOpacity=".45" strokeWidth="1.4" />
      <path d="M168 214c46-78 150-112 250-78" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ArrowLabel({ children }) {
  return <span className="vh-arrow-label">{children} <Icon name="arrow" size={15} /></span>;
}

// Static cutouts stand in for walk cycles. Drop-in files, when supplied, are picked up
// by setting webm / hevc / sheet on each walker. Paths stay null until those files exist
// so the page does not request missing media.
const WALKERS = [
  { id: "walker-01", label: "Young builder with a backpack", facing: "right", fallback: "walker-01", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 24, delay: -2, travel: "right", pause: false, wave: false, height: 128, rest: "3%" },
  { id: "walker-02", label: "Builder with a tote bag", facing: "right", fallback: "walker-02", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 30, delay: -11, travel: "right", pause: false, wave: false, height: 142, rest: "14%" },
  { id: "walker-03", label: "Builder in an orange hoodie, waving", facing: "right", fallback: "walker-03", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 22, delay: -6, travel: "right", pause: true, wave: true, height: 164, rest: "24%" },
  { id: "walker-04", label: "Shorter builder with a backpack", facing: "right", fallback: "walker-04", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 18, delay: -4, travel: "left", pause: false, wave: false, height: 112, rest: "33%" },
  { id: "walker-05", label: "Builder with purple headphones", facing: "right", fallback: "walker-05", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 28, delay: -16, travel: "right", pause: false, wave: false, height: 156, rest: "42%" },
  { id: "walker-06", label: "Builder looking at a phone", facing: "right", fallback: "walker-06", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 20, delay: -1, travel: "left", pause: false, wave: false, height: 146, rest: "52%" },
  { id: "walker-07", label: "Builder in a cap and sunglasses", facing: "right", fallback: "walker-07", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 26, delay: -13, travel: "right", pause: false, wave: false, height: 158, rest: "61%" },
  { id: "walker-08", label: "Builder carrying a laptop", facing: "right", fallback: "walker-08", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 33, delay: -20, travel: "right", pause: true, wave: false, height: 152, rest: "71%" },
  { id: "walker-09", label: "Builder in a gray hoodie", facing: "right", fallback: "walker-09", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 19, delay: -8, travel: "left", pause: false, wave: false, height: 134, rest: "80%" },
  { id: "walker-10", label: "Builder with a coffee cup", facing: "right", fallback: "walker-10", webm: null, hevc: null, sheet: null, frames: 12, frameWidth: 480, frameHeight: 860, duration: 27, delay: -15, travel: "right", pause: true, wave: false, height: 140, rest: "89%" },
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
          className={"vh-walker" + (walker.travel === "left" ? " is-left" : "") + (walker.pause ? " is-pause" : "") + (walker.wave ? " is-wave" : "")}
          style={{ "--dur": walker.duration + "s", "--delay": walker.delay + "s", "--h": walker.height + "px", "--rest": walker.rest }}
        >
          <div className="vh-walker-bob">
            <div className="vh-walker-wave">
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

export default function LandingPage({ navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [home, setHome] = useState(null);
  const [pulse, setPulse] = useState(null);
  const [selected, setSelected] = useState("timi");
  const [storyIndex, setStoryIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [loopNote, setLoopNote] = useState("");
  const searchRef = useRef(null);
  const storyRef = useRef(null);
  const storyLock = useRef(0);

  const go = (page) => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (typeof navigate === "function") navigate(page);
  };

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
    Promise.all([
      fetch("/api/homepage").then(response => response.ok ? response.json() : null).catch(() => null),
      fetch("/api/market-pulse").then(response => response.ok ? response.json() : null).catch(() => null),
    ]).then(([homepage, market]) => {
      if (!active) return;
      setHome(homepage);
      setPulse(market);
    });
    return () => { active = false; };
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
  const pools = photoPools(home);
  const stats = [
    { icon: "users", value: formatInt(startups), label: "Startups" },
    { icon: "layers", value: formatInt(investors), label: "Investors" },
    { icon: "bolt", value: funding, label: "Funding tracked" },
    { icon: "users", value: formatInt(builders), label: "Builders" },
    { icon: "pin", value: formatInt(countries), label: "African countries" },
    { icon: "refresh", value: growth, label: "Network growth" },
  ];

  const showStory = (index) => {
    const next = Math.max(0, Math.min(STORIES.length - 1, index));
    const scroller = storyRef.current;
    storyLock.current = Date.now() + 800;
    setStoryIndex(next);
    if (!scroller) return;
    const card = scroller.querySelectorAll("[data-story]")[next];
    if (!card) return;
    const max = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ left: Math.min(card.offsetLeft, max), behavior: reduce ? "auto" : "smooth" });
  };

  useEffect(() => {
    const scroller = storyRef.current;
    if (!scroller) return undefined;
    let frame = 0;
    const sync = () => {
      if (Date.now() < storyLock.current) return;
      const cards = [...scroller.querySelectorAll("[data-story]")];
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (scroller.scrollLeft >= max - 3) {
        setStoryIndex(cards.length - 1);
        return;
      }
      let best = 0;
      let bestDist = Infinity;
      cards.forEach((card, index) => {
        const dist = Math.abs(card.offsetLeft - scroller.scrollLeft);
        if (dist < bestDist) {
          best = index;
          bestDist = dist;
        }
      });
      setStoryIndex(best);
    };
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(sync);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
    };
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    go("search");
  };

  const scrollToId = (id) => {
    setMenuOpen(false);
    const node = document.getElementById(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusLoop = () => {
    const field = document.getElementById("vh-loop-email");
    if (field) field.focus();
  };

  const submitLoop = (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setLoopNote("Enter a valid email.");
      return;
    }
    setLoopNote("Thanks. We’ll be in touch.");
    setEmail("");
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
          <button type="button" className="vh-wordmark" onClick={() => go("landing")}>VIBR</button>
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
          <div className="vh-wrap vh-hero-grid">
            <div className="vh-hero-copy">
              <p className="vh-hero-pill"><Icon name="bolt" size={14} /> The African Builders Network</p>
              <h1 id="vh-headline">Africa’s next big<br />thing starts on<br /><span>VIBR.</span></h1>
              <p className="vh-lede">A community for African builders, creators, startups and investors. Discover people, projects, opportunities and build what matters.</p>
              <div className="vh-hero-actions">
                <button type="button" className="vh-join vh-join-lg" onClick={() => go("account-signup")}><ArrowLabel>Join the community</ArrowLabel></button>
                <button type="button" className="vh-outline" onClick={() => go("feed")}>Explore VIBR</button>
              </div>
              <div className="vh-trust">
                <p>Trusted by African builders</p>
                <Logos />
              </div>
            </div>
            <div className="vh-hero-aside">
              <Globe />
              <div className="vh-pulse">
                <span className="vh-pulse-brand"><Icon name="bolt" size={14} /> VIBR LIVE PULSE</span>
                <span className="vh-live"><i /> LIVE · UPDATING</span>
                <div className="vh-ticker" aria-hidden="true">
                  <div className="vh-ticker-track">
                    {[0, 1].map(copy => (
                      <div className="vh-ticker-group" key={copy}>
                        {ticker.map(item => <span key={copy + item}>{item}</span>)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="vh-sr">Live updates: {ticker.join(". ")}</p>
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
              <HdImage name="hero" priority alt="VIBR character, a young African builder in purple headphones and a black hoodie" width={858} height={1098} />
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
                <button type="button" className={"vh-sector tone-" + sector.tone} key={sector.name} onClick={() => go("feed")}>
                  <Icon name={sector.icon} size={26} />
                  <strong>{sector.name}</strong>
                  <small>{formatInt(sectorCount(home?.discover?.sectors, sector))} projects</small>
                </button>
              ))}
            </div>
          </div>
        </section>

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
                <button type="button" className="vh-project vh-project-feature" onClick={() => go("feed")}>
                  <span className="vh-project-copy">
                    <span className="vh-mark">Z</span>
                    <strong>ZuriPay</strong>
                    <small>Payments infrastructure for African businesses.</small>
                    <span className="vh-project-meta"><i>Fintech</i><Flag code="ng" /> Nigeria</span>
                  </span>
                  <HdImage className="vh-project-photo" name="zuri" alt="ZuriPay founder, a young African woman with locs and glasses" width={738} height={1090} />
                  <span className="vh-project-go" aria-hidden="true"><Icon name="arrow" size={14} /></span>
                </button>
                <button type="button" className="vh-project" onClick={() => go("feed")}>
                  <span className="vh-mark is-green"><Icon name="chart" size={18} /></span>
                  <strong>Mino Markets</strong>
                  <small>Kenyan prediction markets platform.</small>
                  <span className="vh-project-meta"><Flag code="ke" /> Kenya</span>
                </button>
                <button type="button" className="vh-project" onClick={() => go("feed")}>
                  <span className="vh-mark is-blue"><Icon name="book" size={18} /></span>
                  <strong>Ivywell School</strong>
                  <small>Online school for African learners.</small>
                  <span className="vh-project-meta"><Flag code="gh" /> Ghana</span>
                </button>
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
                      <HdImage name={person.avatar} alt="" width={640} height={840} />
                    </span>
                    <span className="vh-person-name">{person.name} <Verified /></span>
                    <span className="vh-person-role">{person.role}</span>
                  </button>
                ))}
              </div>
              <div className="vh-photo-row">
                {BUILDERS.map(person => (
                  <button type="button" key={person.id} className={selected === person.id ? "vh-photo-ring is-selected" : "vh-photo-ring"} onClick={() => setSelected(person.id)} aria-label={person.name + ", real photo"}>
                    <RealPhoto src={matchPhoto(pools, person.pattern)} name={person.photo} alt="" />
                  </button>
                ))}
                <button type="button" className="vh-more-count" onClick={() => go("leaderboard")}>{plusLabel}</button>
              </div>
              <button type="button" className="vh-soft-pill vh-people-cta" onClick={() => go("leaderboard")}><ArrowLabel>Explore people</ArrowLabel></button>
            </div>
          </div>
        </section>
        <section className="vh-band vh-resources-band" id="vh-resources" aria-labelledby="vh-resources-title">
          <div className="vh-wrap vh-resources">
            <p className="vh-kicker">RESOURCES &amp; STORIES</p>
            <h2 id="vh-resources-title">Learn, build and grow</h2>
            <p className="vh-lede">Guides, founder stories, market insights and practical resources for African builders.</p>
            <div className="vh-story-stage">
              <button type="button" className="vh-story-arrow is-prev" aria-label="Previous story" disabled={storyIndex === 0} onClick={() => showStory(storyIndex - 1)}>
                <Icon name="chevL" size={18} />
              </button>
              <div className="vh-story-window" ref={storyRef}>
                {STORIES.map((story, index) => (
                  <button type="button" key={story.id} data-story className={index === storyIndex ? "vh-story-card is-current" : "vh-story-card"} onClick={() => go("hackathons")}>
                    <span className="vh-story-media">
                      <HdImage name={story.image} alt={story.alt} width={1280} height={720} />
                      <em className={"vh-story-tag is-" + story.tone}>{story.tag}</em>
                    </span>
                    <span className="vh-story-copy">
                      <strong>{story.title}</strong>
                      <small>{story.time}</small>
                    </span>
                  </button>
                ))}
              </div>
              <button type="button" className="vh-story-arrow is-next" aria-label="Next story" disabled={storyIndex === STORIES.length - 1} onClick={() => showStory(storyIndex + 1)}>
                <Icon name="chevR" size={18} />
              </button>
            </div>
            <div className="vh-dots" role="tablist" aria-label="Story pages">
              {STORIES.map((story, index) => (
                <button type="button" key={story.id} className={index === storyIndex ? "is-active" : ""} aria-label={"Show " + story.title} aria-current={index === storyIndex ? "true" : undefined} onClick={() => showStory(index)} />
              ))}
            </div>
            <button type="button" className="vh-soft-pill vh-resources-cta" onClick={() => go("hackathons")}><ArrowLabel>Explore all resources</ArrowLabel></button>
          </div>
        </section>
      </main>

      <footer className="vh-footer">
        <div className="vh-wrap vh-footer-top">
          <div className="vh-footer-brand">
            <button type="button" className="vh-footer-mark" onClick={() => go("landing")}>VIBR<i className="vh-blue-dot" aria-hidden="true" /></button>
            <strong>The African Builders Network</strong>
            <p>Build boldly. Find your people. Move Africa forward.</p>
            <div className="vh-footer-avatars">
              {BUILDERS.map(person => (
                <span className="vh-footer-avatar" key={person.id}>
                  <HdImage name={person.avatar} alt="" width={320} height={420} />
                </span>
              ))}
            </div>
            <div className="vh-footer-photos">
              {BUILDERS.map(person => (
                <span className="vh-photo-ring" key={person.id}>
                  <RealPhoto src={matchPhoto(pools, person.pattern)} name={person.photo} alt="" />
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
        <WalkerParade />
        <div className="vh-wrap vh-legal">
          <span>© {new Date().getFullYear()} VIBR. All rights reserved.</span>
          <div className="vh-legal-links">
            <button type="button">Privacy</button>
            <button type="button">Terms</button>
            <button type="button">Guidelines</button>
          </div>
          <em>Built for Africa’s builders.</em>
        </div>
      </footer>
    </div>
  );
}
