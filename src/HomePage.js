import { useEffect, useMemo, useState } from "react";
import "./HomePage.css";
import "./HomeFlagship.css";

const NAV = [
  ["Explore", "feed"],
  ["Projects", "feed"],
  ["People", "leaderboard"],
  ["Opportunities", "bounties"],
  ["Resources", "hackathons"],
  ["Community", "community"],
];

const TOPICS = ["AI & Data", "Fintech", "HealthTech", "EdTech", "Climate", "SaaS"];

const HERO_HEADLINE_END = "VIBR.";

const PILLARS = [
  { number: "01", title: "Show what you’re building", copy: "Launch a project page, share progress and make your work discoverable.", detail: "PROJECTS & IDEAS", page: "feed", icon: "layers", tone: "ink" },
  { number: "02", title: "Find your people", copy: "Meet builders, designers, founders and specialists who understand the mission.", detail: "PEOPLE & NETWORK", page: "leaderboard", icon: "users", tone: "blue" },
  { number: "03", title: "Build together", copy: "Find co-founders, teammates and collaborators for your next serious idea.", detail: "COLLABORATIONS", page: "collabs", icon: "handshake", tone: "mint" },
  { number: "04", title: "Find work that matters", copy: "Discover bounties, paid challenges and opportunities to put your skills to work.", detail: "BOUNTIES & WORK", page: "bounties", icon: "briefcase", tone: "sand" },
  { number: "05", title: "Learn in public", copy: "Exchange knowledge, join focused spaces and grow alongside your peers.", detail: "COMMUNITY & LEARNING", page: "community", icon: "message", tone: "lavender" },
  { number: "06", title: "Move ideas forward", copy: "Take part in hackathons, build sprints and programmes that create momentum.", detail: "HACKATHONS & SPRINTS", page: "hackathons", icon: "rocket", tone: "night" },
];

const ECOSYSTEM = [
  { title: "People", copy: "Meet builders and find your next collaborator.", page: "leaderboard", icon: "users" },
  { title: "Projects", copy: "Explore what African builders are creating.", page: "feed", icon: "layers" },
  { title: "Startups", copy: "Discover African startups and emerging teams.", page: "companies", icon: "rocket" },
  { title: "Opportunities", copy: "Discover bounties, challenges and hackathons.", page: "bounties", icon: "briefcase" },
  { title: "Resources", copy: "Learn, share knowledge and grow your craft.", page: "hackathons", icon: "book" },
];

const HERO_SRC = "/home/hero-2400.webp";
const HERO_SRCSET = "/home/hero-1200.webp 1200w, /home/hero-1600.webp 1600w, /home/hero-2400.webp 2400w, /home/hero-3200.webp 3200w";

function Icon({ name, size = 19 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.2 4.2" /></>,
    arrow: <><path d="M4 12h15" /><path d="m13 5 7 7-7 7" /></>,
    users: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20" /><circle cx="9" cy="7" r="3.5" /><path d="M22 20v-1.5a4 4 0 0 0-3-3.87M16 3.2a3.5 3.5 0 0 1 0 6.8" /></>,
    "users-round": <><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.2a6.5 6.5 0 0 1 13 0V20"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.6M18 14.5a5.1 5.1 0 0 1 3.5 4.8V20"/></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    handshake: <><path d="m3 12 4-4 4 1 2-2 4 1 4 4-3 3-3-2-3 3-3-2-3 2-3-4Z" /><path d="m7 8 3-3 4 1 3-1 3 3" /><path d="m10 14 2 2m1-3 2 2" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" /><path d="M4 6v16M8 7h8M8 11h8" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.7L4 20l1.3-3.8A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /><path d="M8 11h8M8 14h5" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    rocket: <><path d="M5 15c-1.5 0-2.5 1-3 3 2 0 3-.5 3-2" /><path d="M8 14 5 11c2-4 6-7 14-8-1 8-4 12-8 14l-3-3Z" /><circle cx="15" cy="9" r="1.5" /><path d="m8 16-1 5 4-3" /></>,
    chart: <><path d="M4 20V11h4v9M10 20V5h4v15M16 20V8h4v12" /></>,
    database: <><ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v7c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5M3.5 12v7c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3v-7"/></>,
    zap: <><path d="m13 2-3 8h7l-6 12 1-9H5l8-11Z" /></>,
    comment: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.7L4 20l1.3-3.8A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /></>,
    bookmark: <><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };

  return <svg {...common}>{paths[name] || paths.compass}</svg>;
}

function Brand({ onClick }) {
  return (
    <button type="button" className="vh-brand-mark" onClick={onClick} aria-label="VIBR home">
      <span>VIBR</span><i aria-hidden="true" />
    </button>
  );
}

function HeroGlobe() {
  return (
    <svg className="vh-hero-globe" viewBox="0 0 520 520" aria-hidden="true">
      <defs>
        <radialGradient id="vh-globe-fill" cx="34%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#B9D4FF" stopOpacity=".92" />
          <stop offset="46%" stopColor="#4B7BE8" stopOpacity=".65" />
          <stop offset="100%" stopColor="#172C63" stopOpacity=".94" />
        </radialGradient>
        <linearGradient id="vh-globe-edge" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#FFFFFF" stopOpacity=".85" />
          <stop offset="1" stopColor="#2F63D9" stopOpacity=".08" />
        </linearGradient>
        <clipPath id="vh-globe-clip"><circle cx="260" cy="260" r="190" /></clipPath>
        <filter id="vh-globe-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <circle cx="260" cy="260" r="205" fill="#467BFF" opacity=".16" filter="url(#vh-globe-glow)" />
      <ellipse cx="260" cy="260" rx="239" ry="88" fill="none" stroke="#6D91EC" strokeWidth="1.5" strokeOpacity=".42" transform="rotate(-25 260 260)" />
      <circle cx="260" cy="260" r="190" fill="url(#vh-globe-fill)" stroke="url(#vh-globe-edge)" strokeWidth="2" />
      <g clipPath="url(#vh-globe-clip)" fill="none" stroke="#D9E6FF" strokeOpacity=".28" strokeWidth="1.4">
        <ellipse cx="260" cy="260" rx="78" ry="190" />
        <ellipse cx="260" cy="260" rx="145" ry="190" />
        <ellipse cx="260" cy="260" rx="190" ry="65" />
        <ellipse cx="260" cy="260" rx="190" ry="128" />
        <path d="M65 260h390M260 65v390" />
      </g>
      <g clipPath="url(#vh-globe-clip)" fill="#C4D5FB" fillOpacity=".62">
        <path d="m157 137 25-13 25 7 13 20 29 6 8 19-18 11-6 25-20 12-2 25-18 16-24-18-4-22-25-13-10-27 9-25z" />
        <path d="m270 190 31-17 33 8 13 25-9 25-24 8-12 28-22 4-11-24-24-10-9-22z" />
        <path d="m314 286 31-10 24 18 6 30-17 19-4 31-19 24-14-22-17-13 1-31-20-21z" />
        <path d="m176 290 18 12 6 28-14 24-10 38-16-18 2-35-14-22z" />
        <path d="m94 234 15-10 15 8-6 15-18 3zM357 141l22-8 17 13-7 18-22-1z" />
      </g>
      <ellipse cx="260" cy="260" rx="239" ry="88" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity=".35" transform="rotate(-25 260 260)" />
      <circle cx="449" cy="162" r="5" fill="#FFFFFF" />
      <circle cx="79" cy="337" r="4" fill="#A9C4FF" />
    </svg>
  );
}

function AfricaDots() {
  return (
    <svg className="vh-africa-dots" viewBox="0 0 440 470" role="img" aria-label="Dotted map of Africa">
      <defs>
        <pattern id="vh-africa-dot-pattern" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.9" fill="#245BEB" />
        </pattern>
        <clipPath id="vh-africa-clip">
          <path d="M145 27 183 20 205 31 226 25 246 41 264 39 279 59 300 65 305 91 331 99 337 120 359 132 352 154 373 169 360 188 375 205 354 218 347 242 328 250 316 272 302 294 293 320 281 348 265 377 254 407 238 432 219 420 207 395 198 365 183 339 171 310 151 283 139 253 120 231 104 202 91 173 72 146 83 121 70 98 92 78 111 59 130 44Z" />
        </clipPath>
      </defs>
      <g clipPath="url(#vh-africa-clip)">
        <rect x="55" y="10" width="335" height="440" fill="url(#vh-africa-dot-pattern)" />
      </g>
      <path d="M145 27 183 20 205 31 226 25 246 41 264 39 279 59 300 65 305 91 331 99 337 120 359 132 352 154 373 169 360 188 375 205 354 218 347 242 328 250 316 272 302 294 293 320 281 348 265 377 254 407 238 432 219 420 207 395 198 365 183 339 171 310 151 283 139 253 120 231 104 202 91 173 72 146 83 121 70 98 92 78 111 59 130 44Z" fill="none" stroke="#245BEB" strokeWidth="1.2" strokeDasharray="2 8" opacity=".4" />
      <circle cx="169" cy="150" r="5" fill="#1457FF" />
      <circle cx="250" cy="207" r="5" fill="#1457FF" />
      <circle cx="222" cy="309" r="5" fill="#1457FF" />
      <circle cx="308" cy="133" r="5" fill="#1457FF" />
    </svg>
  );
}

function normalizeTags(tags) {
  if (!tags) return [];
  const values = Array.isArray(tags) ? tags : [tags];
  return values
    .map((tag) => {
      if (Array.isArray(tag)) return String(tag[0] || "");
      if (tag && typeof tag === "object") return String(tag.name || tag.label || "");
      return String(tag || "");
    })
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 2);
}

function toHomePost(post, index) {
  if (!post || typeof post !== "object") return null;
  const profile = post.profiles || post.profile || post.author || {};
  const title = String(post.title || "").trim();
  const description = String(post.description || "").trim();
  const fullName = String(profile.full_name || profile.username || "VIBR builder").trim();
  const comments = Array.isArray(post.comments) ? post.comments.length : Number(post.comment_count || 0);
  const votes = Array.isArray(post.votes) ? post.votes.length : Number(post.vote_count || 0);

  return {
    id: post.id || "community-post-" + index,
    title: title || description || "A new update from the VIBR community",
    description: description && description !== title ? description : "",
    author: fullName,
    initials: fullName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    avatar: profile.avatar_url || "",
    country: profile.country || "",
    role: profile.role || "",
    image: post.image_url || "",
    tags: normalizeTags(post.tags),
    comments: Number.isFinite(comments) ? comments : 0,
    votes: Number.isFinite(votes) ? votes : 0,
    createdAt: post.created_at,
  };
}

function EmptyState({ title, copy, action, onAction }) {
  return (
    <div className="vh-empty-state">
      <span className="vh-empty-icon"><Icon name="compass" size={19} /></span>
      <strong>{title}</strong>
      <p>{copy}</p>
      {action && <button type="button" onClick={onAction}>{action}<Icon name="arrow" size={14} /></button>}
    </div>
  );
}

function ProfileThumb({ post, size = "md" }) {
  return post.avatar
    ? <img className={"vh-profile-thumb is-" + size} src={post.avatar} alt="" loading="lazy" />
    : <span className={"vh-profile-thumb vh-profile-initials is-" + size} aria-hidden="true">{post.initials || "VB"}</span>;
}

function LiveFeedCard({ post, onOpen }) {
  const summary = post.description || post.title;
  const tags = post.tags.length ? post.tags : (post.country ? [post.country] : []);

  return (
    <button
      type="button"
      className="vh-live-item"
      onClick={onOpen}
      aria-label={"Open community post by " + post.author + ": " + summary}
    >
      <span className="vh-live-identity">
        <ProfileThumb post={post} size="feed" />
        <strong>{post.author}</strong>
        <span className="vh-live-score"><i aria-hidden="true">▲</i>{post.votes.toLocaleString()}</span>
      </span>
      <span className="vh-live-summary">{summary}</span>
      {tags.length > 0 && (
        <span className="vh-live-tags">
          {tags.map((tag, index) => <i key={tag + index}>{tag}</i>)}
        </span>
      )}
    </button>
  );
}

function OpportunityPanel({ onBounties, onHackathons, onCollabs }) {
  return (
    <div className="vh-opportunity-panel">
      <div className="vh-opportunity-lead">
        <span className="vh-opportunity-icon"><Icon name="briefcase" size={23} /></span>
        <div>
          <strong>Make your next move.</strong>
          <p>Find challenges, paid work and people to build with.</p>
        </div>
      </div>
      <button type="button" className="vh-opportunity-link" onClick={onBounties}>
        <span className="vh-opportunity-mini"><Icon name="briefcase" size={17} /></span>
        <span><strong>Bounties & paid challenges</strong><small>Put your skills to work</small></span>
        <Icon name="arrow" size={15} />
      </button>
      <button type="button" className="vh-opportunity-link" onClick={onHackathons}>
        <span className="vh-opportunity-mini"><Icon name="rocket" size={17} /></span>
        <span><strong>Hackathons & build sprints</strong><small>Turn an idea into momentum</small></span>
        <Icon name="arrow" size={15} />
      </button>
      <button type="button" className="vh-opportunity-link" onClick={onCollabs}>
        <span className="vh-opportunity-mini"><Icon name="handshake" size={17} /></span>
        <span><strong>Find a collaborator</strong><small>Meet your next teammate</small></span>
        <Icon name="arrow" size={15} />
      </button>
    </div>
  );
}

function CategoryCard({ item, onOpen }) {
  return (
    <button type="button" className="vh-category-card" onClick={onOpen}>
      <span className="vh-category-icon"><Icon name={item.icon} size={21} /></span>
      <span className="vh-category-copy"><strong>{item.title}</strong><small>{item.copy}</small></span>
      <span className="vh-category-arrow"><Icon name="arrow" size={15} /></span>
    </button>
  );
}

function PillarCard({ item, onOpen }) {
  return (
    <button type="button" className={"vh-pillar-card tone-" + item.tone} onClick={onOpen}>
      <span className="vh-pillar-top"><span>{item.number}</span><Icon name={item.icon} size={21} /></span>
      <span className="vh-pillar-title">{item.title}</span>
      <span className="vh-pillar-copy">{item.copy}</span>
      <span className="vh-pillar-bottom"><i>{item.detail}</i><Icon name="arrow" size={15} /></span>
    </button>
  );
}


function displayCount(value) {
  return value == null ? "—" : Number(value).toLocaleString();
}

function MetricStrip({ stats }) {
  const metrics = [
    { key: "builders", label: "Builders", icon: "users" },
    { key: "projects", label: "Projects", icon: "layers" },
    { key: "collaborations", label: "Collaborations", icon: "handshake" },
    { key: "opportunities", label: "Opportunities", icon: "zap" },
    { key: "countries", label: "African countries", icon: "chart" },
  ];
  return (
    <section className="vh-metric-strip vh-container" aria-label="VIBR platform metrics">
      {metrics.map(metric => (
        <div className="vh-metric" key={metric.key}>
          <span className="vh-metric-icon"><Icon name={metric.icon} size={26}/></span>
          <span className="vh-metric-copy">
            <strong>{displayCount(stats?.[metric.key])}</strong>
            <small>{metric.label}</small>
          </span>
        </div>
      ))}
    </section>
  );
}

function relativeTime(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return minutes < 2 ? "Just now" : minutes + "m ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + "h ago";
  const days = Math.floor(hours / 24);
  return days < 7 ? days + "d ago" : date.toLocaleDateString(undefined,{day:"numeric",month:"short"});
}

function DashboardProjectRow({ post, index, onOpen }) {
  const palettes = ["violet","green","amber"];
  return (
    <button type="button" className="vh-dashboard-project" onClick={onOpen}>
      <span className={"vh-project-mark "+palettes[index%palettes.length]}>
        {post.image
          ? <img src={post.image} alt="" loading="lazy"/>
          : <Icon name={index===1?"compass":index===2?"book":"layers"} size={23}/>}
      </span>
      <span className="vh-dashboard-row-main">
        <strong>{post.title}</strong>
        <small>{post.description || ("By "+post.author)}</small>
        <span className="vh-dashboard-tags">
          {post.tags.slice(0,2).map(tag=><i key={tag}>{tag}</i>)}
          {post.country&&<i>{post.country}</i>}
        </span>
      </span>
      <Icon name="bookmark" size={17}/>
    </button>
  );
}

function DiscussionRow({ post, onOpen }) {
  return (
    <button type="button" className="vh-dashboard-discussion" onClick={onOpen}>
      <ProfileThumb post={post} size="feed"/>
      <span className="vh-dashboard-row-main">
        <strong>{post.title}</strong>
        <small>{post.author} <i>·</i> {post.comments} {post.comments===1?"reply":"replies"} <i>·</i> {relativeTime(post.createdAt)}</small>
      </span>
      <span className="vh-discussion-count"><Icon name="comment" size={13}/>{post.comments}</span>
    </button>
  );
}

function OpportunityRow({ item, onOpen }) {
  return (
    <button type="button" className="vh-dashboard-opportunity" onClick={onOpen}>
      <span className="vh-opportunity-symbol"><Icon name={item.kind==="Collaboration"?"users":item.kind==="Grant / Challenge"?"rocket":"briefcase"} size={20}/></span>
      <span className="vh-dashboard-row-main">
        <strong>{item.displayTitle}</strong>
        <small>{item.kind} <i>·</i> {item.detail}</small>
      </span>
      <span className="vh-opportunity-kind">{item.kind==="Collaboration"?"Co-founder":item.kind==="Grant / Challenge"?"Grant":"Open"}</span>
    </button>
  );
}

function DashboardLoadingRows() {
  return <div className="vh-dashboard-loading" aria-label="Loading VIBR activity"><i/><i/><i/></div>;
}

function LatestDashboard({ posts, opportunities, onPost, navigate, loading }) {
  const projects = posts.slice(0,3);
  const discussions = posts.filter(post=>post.comments>0).slice(0,3);
  return (
    <section className="vh-section vh-container vh-latest-dashboard" aria-labelledby="vh-latest-title">
      <div className="vh-section-heading vh-dashboard-section-heading">
        <div>
          <p className="vh-section-kicker">WHAT’S HAPPENING RIGHT NOW</p>
          <h2 id="vh-latest-title">Latest on VIBR.</h2>
          <p>New projects, conversations, opportunities and community activity.</p>
        </div>
        <button type="button" className="vh-section-link" onClick={()=>navigate("feed")}>View all <Icon name="arrow" size={15}/></button>
      </div>
      <div className="vh-latest-grid">
        <section className="vh-dashboard-panel" aria-label="Recent projects">
          <div className="vh-dashboard-panel-heading"><h3>Recent Projects</h3><button type="button" onClick={()=>navigate("feed")}>View all <Icon name="arrow" size={13}/></button></div>
          <div className="vh-dashboard-list">
            {loading ? <DashboardLoadingRows/> : projects.length ? projects.map((post,index)=>(
              <DashboardProjectRow key={post.id} post={post} index={index} onOpen={()=>onPost(post.id)}/>
            )) : (
              <div className="vh-dashboard-empty">
                <span><Icon name="layers" size={22}/></span>
                <strong>Your next project belongs here.</strong>
                <p>Share what you are building and make it discoverable across VIBR.</p>
                <button type="button" onClick={()=>navigate("account-signup")}>Share a project <Icon name="arrow" size={13}/></button>
              </div>
            )}
          </div>
        </section>

        <section className="vh-dashboard-panel" aria-label="Community discussions">
          <div className="vh-dashboard-panel-heading"><h3>Community Discussions</h3><button type="button" onClick={()=>navigate("community")}>View all <Icon name="arrow" size={13}/></button></div>
          <div className="vh-dashboard-list">
            {loading ? <DashboardLoadingRows/> : discussions.length ? discussions.map(post=>(
              <DiscussionRow key={post.id} post={post} onOpen={()=>onPost(post.id)}/>
            )) : (
              <div className="vh-dashboard-empty">
                <span><Icon name="message" size={22}/></span>
                <strong>Start the first conversation.</strong>
                <p>Ask a question, share a lesson or get feedback from other builders.</p>
                <button type="button" onClick={()=>navigate("community")}>Join the conversation <Icon name="arrow" size={13}/></button>
              </div>
            )}
          </div>
        </section>

        <section className="vh-dashboard-panel" aria-label="New opportunities">
          <div className="vh-dashboard-panel-heading"><h3>New Opportunities</h3><button type="button" onClick={()=>navigate("bounties")}>View all <Icon name="arrow" size={13}/></button></div>
          <div className="vh-dashboard-list">
            {loading ? <DashboardLoadingRows/> : opportunities.length ? opportunities.slice(0,3).map(item=>(
              <OpportunityRow key={item.id} item={item} onOpen={()=>navigate(item.page)}/>
            )) : (
              <div className="vh-dashboard-empty">
                <span><Icon name="briefcase" size={22}/></span>
                <strong>Make the next opportunity happen.</strong>
                <p>Explore open bounties, grants and collaborations as new listings arrive.</p>
                <button type="button" onClick={()=>navigate("bounties")}>Explore opportunities <Icon name="arrow" size={13}/></button>
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}

function sectorFor(tag) {
  const value=String(tag||"").toLowerCase();
  if(/ai|machine|data|artificial/.test(value))return "AI & Data";
  if(/fintech|finance|payment|bank/.test(value))return "Fintech";
  if(/health|medical|care/.test(value))return "HealthTech";
  if(/education|learning|edtech/.test(value))return "EdTech";
  if(/climate|energy|agri|farm/.test(value))return "ClimateTech";
  if(/saas|software|platform|cloud/.test(value))return "SaaS";
  return "Others";
}

function buildActivity(posts) {
  const now=Date.now();
  const buckets=Array.from({length:5},(_,index)=>({
    label:["24–30d","18–24d","12–18d","6–12d","This week"][index],
    start:now-(5-index)*6*86400000,
    end:now-(4-index)*6*86400000,
    count:0
  }));
  posts.forEach(post=>{
    const time=new Date(post.createdAt||0).getTime();
    const bucket=buckets.find(item=>time>=item.start&&time<item.end);
    if(bucket)bucket.count+=1;
  });
  return buckets;
}

const DISCOVER_PALETTE = ["#155BFF","#7C4DFF","#21B7B0","#F07866","#F3BC3E","#91A6C9"];

function DiscoverDonut({ sectors }) {
  const valid=(sectors||[]).filter(item=>Number(item.count)>0);
  let cursor=0;
  const stops=valid.map((item,index)=>{
    const begin=cursor;
    cursor+=Number(item.percentage||0);
    return DISCOVER_PALETTE[index%DISCOVER_PALETTE.length]+" "+begin+"% "+cursor+"%";
  });
  const background=stops.length
    ?"conic-gradient("+stops.join(",")+")"
    :"conic-gradient(#E7EDF6 0 100%)";
  return (
    <div className={"vh-discover-donut "+(!valid.length?"is-empty":"")} style={{background}}>
      <span>
        <strong>{valid.reduce((sum,item)=>sum+Number(item.count||0),0).toLocaleString()}</strong>
        <small>Tagged projects</small>
      </span>
    </div>
  );
}

function DiscoverAvatar({ person, index=0 }) {
  const initials=String(person?.name||"VB").trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join("").toUpperCase();
  return person?.avatar_url
    ? <img className="vh-discover-avatar" src={person.avatar_url} alt={person.name||"VIBR builder"} loading="lazy"/>
    : <span className={"vh-discover-avatar vh-discover-avatar-initial avatar-tone-"+(index%4)} aria-label={person?.name||"VIBR builder"}>{initials||"VB"}</span>;
}

function DiscoverTab({ active, icon, children, onClick }) {
  return (
    <button type="button" className={active?"vh-discover-tab is-active":"vh-discover-tab"} onClick={onClick}>
      <Icon name={icon} size={16}/>
      <span>{children}</span>
    </button>
  );
}

function DiscoverDashboard({ data, loading, navigate }) {
  const [activeTab,setActiveTab]=useState("overview");
  const people=Array.isArray(data?.recentPeople)?data.recentPeople:[];
  const sectors=Array.isArray(data?.sectors)?data.sectors:[];
  const countries=Array.isArray(data?.countries)?data.countries:[];
  const countryCount=Number(data?.people||0);
  const startupCount=Number(data?.projects||0);
  const investorCount=Number(data?.investors||0);
  const fundingTracked=Boolean(data?.funding?.tracked);
  const topSector=sectors[0];
  const topCountry=countries[0];
  const mapCaption=topCountry
    ? topCountry.name+" currently accounts for "+topCountry.percentage+"% of VIBR builder profiles."
    : "Builder locations will appear as members complete their profiles.";
  const scrollTo=(tab,id)=>{
    setActiveTab(tab);
    if(tab==="overview"){
      document.getElementById("vh-discover-dashboard")?.scrollIntoView({behavior:"smooth",block:"start"});
      return;
    }
    document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"center"});
  };

  return (
    <section className="vh-section vh-container vh-discover-dashboard" id="vh-discover-dashboard" aria-labelledby="vh-discover-heading">
      <div className="vh-discover-heading">
        <div className="vh-discover-title-block">
          <p className="vh-discover-eyebrow"><span>DISCOVER</span><i/></p>
          <h2 id="vh-discover-heading">Explore African <em>startup data</em></h2>
          <p>Browse VIBR projects, sectors, investor profiles, funding signals and the people building across Africa.</p>
        </div>
        <nav className="vh-discover-tabs" aria-label="Discover categories">
          <DiscoverTab active={activeTab==="overview"} icon="chart" onClick={()=>scrollTo("overview")}>Overview</DiscoverTab>
          <DiscoverTab active={activeTab==="startups"} icon="rocket" onClick={()=>scrollTo("startups","vh-discover-projects")}>Startups</DiscoverTab>
          <DiscoverTab active={activeTab==="investors"} icon="users" onClick={()=>scrollTo("investors","vh-discover-investors")}>Investors</DiscoverTab>
          <DiscoverTab active={activeTab==="funding"} icon="database" onClick={()=>scrollTo("funding","vh-discover-funding")}>Funding</DiscoverTab>
          <DiscoverTab active={activeTab==="people"} icon="users-round" onClick={()=>scrollTo("people","vh-discover-people")}>People</DiscoverTab>
        </nav>
      </div>

      <div className="vh-discover-cards">
        <article className="vh-discover-card vh-discover-card-startups" id="vh-discover-projects">
          <div className="vh-discover-card-top">
            <span className="vh-discover-card-label"><Icon name="rocket" size={18}/> STARTUPS</span>
            <span className="vh-discover-card-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="vh-discover-metric">
            <strong>{loading?"—":startupCount.toLocaleString()}</strong>
            <span className="vh-discover-live-pill"><i/> {loading?"LOADING":"VIBR DATA"}</span>
          </div>
          <p className="vh-discover-card-subtitle">Projects and early-stage builds on VIBR</p>
          <div className="vh-discover-map">
            <div className="vh-discover-map-orbit"/>
            <AfricaDots/>
            {countries.some(country=>/nigeria/i.test(country.name))&&<span className="vh-map-country-tag tag-ng">NG</span>}
          </div>
          <p className="vh-discover-card-insight">
            {loading?"Loading project and location data…":startupCount
              ? <>{startupCount===1?"A project is":"Projects are"} listed on VIBR. {mapCaption}</>
              :"Your first public project will appear here."}
          </p>
          <button type="button" className="vh-discover-card-action" onClick={()=>navigate("feed")}>Browse projects <span>→</span></button>
        </article>

        <article className="vh-discover-card vh-discover-card-sectors" id="vh-discover-sectors">
          <div className="vh-discover-card-top">
            <span className="vh-discover-card-label"><Icon name="layers" size={18}/> SECTORS</span>
            <span className="vh-discover-card-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="vh-discover-sector-main">
            <DiscoverDonut sectors={sectors}/>
            <div className="vh-discover-sector-legend">
              {sectors.length?sectors.slice(0,5).map((sector,index)=>(
                <div key={sector.name}>
                  <i style={{background:DISCOVER_PALETTE[index%DISCOVER_PALETTE.length]}}/>
                  <span>{sector.name}</span>
                  <b>{sector.percentage}%</b>
                </div>
              )):(
                <p>{loading?"Reading project tags…":"Sector insights will appear as projects add tags."}</p>
              )}
            </div>
          </div>
          <div className="vh-discover-sector-bars" aria-label="Project sector distribution">
            {sectors.length?sectors.slice(0,8).map((sector,index)=>(
              <i key={sector.name} style={{height:Math.max(8,Number(sector.percentage||0)*.58)+"%",background:DISCOVER_PALETTE[index%DISCOVER_PALETTE.length]}}/>
            )):<span>No sector data yet</span>}
          </div>
          <p className="vh-discover-card-insight">
            {topSector
              ? <><strong>{topSector.name}</strong> is the leading tagged sector in the current project list.</>
              :"Add project tags to reveal VIBR's strongest sectors."}
          </p>
          <button type="button" className="vh-discover-card-action" onClick={()=>navigate("feed")}>Browse by sector <span>→</span></button>
        </article>

        <article className="vh-discover-card vh-discover-card-investors" id="vh-discover-investors">
          <div className="vh-discover-card-top">
            <span className="vh-discover-card-label"><Icon name="users" size={18}/> INVESTORS</span>
            <span className="vh-discover-card-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="vh-discover-metric">
            <strong>{loading?"—":investorCount.toLocaleString()}</strong>
            <span className="vh-discover-live-pill"><i/> REGISTERED</span>
          </div>
          <p className="vh-discover-card-subtitle">Investor profiles across the VIBR network</p>
          <div className="vh-investor-matrix" aria-hidden="true">
            {Array.from({length:96},(_,index)=>(
              <i key={index} className={index%12<4?"tone-bright":index%12<7?"tone-mid":"tone-soft"}/>
            ))}
          </div>
          <div className="vh-investor-types">
            <span><i className="type-vc"/> Venture capital</span>
            <span><i className="type-angel"/> Angel investors</span>
            <span><i className="type-corp"/> Corporate</span>
            <span><i className="type-other"/> Other backers</span>
          </div>
          <p className="vh-discover-card-insight">
            {investorCount
              ? investorCount.toLocaleString()+" investor profiles are registered. Investor preferences will appear as profiles are completed."
              :"Investor profiles are not listed yet. This space will fill as funds and backers join VIBR."}
          </p>
          <button type="button" className="vh-discover-card-action" onClick={()=>navigate("investor-signup")}>Explore investors <span>→</span></button>
        </article>

        <article className="vh-discover-card vh-discover-card-funding" id="vh-discover-funding">
          <div className="vh-discover-card-top">
            <span className="vh-discover-card-label"><Icon name="database" size={18}/> FUNDING</span>
            <span className="vh-discover-card-arrow" aria-hidden="true">↗</span>
          </div>
          {fundingTracked?(
            <div className="vh-discover-metric"><strong>{data.funding.totalLabel}</strong><span className="vh-discover-live-pill"><i/> TRACKED</span></div>
          ):(
            <div className="vh-funding-not-tracked">
              <strong>Not tracked <span>yet</span></strong>
              <small>Funding-round data is not currently recorded in VIBR.</small>
            </div>
          )}
          <p className="vh-discover-card-subtitle">Funding rounds and capital activity</p>
          <div className={"vh-funding-chart "+(!fundingTracked?"is-placeholder":"")}>
            <svg viewBox="0 0 310 160" preserveAspectRatio="none" role="img" aria-label={fundingTracked?"Funding activity trend":"Funding chart awaiting verified round data"}>
              <defs>
                <linearGradient id="vh-funding-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2D7BFF" stopOpacity=".24"/>
                  <stop offset="100%" stopColor="#2D7BFF" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <path className="vh-funding-gridline" d="M0 35H310 M0 78H310 M0 121H310"/>
              {fundingTracked
                ? <><path className="vh-funding-area" d={data.funding.areaPath}/><path className="vh-funding-line" d={data.funding.linePath}/></>
                : <path className="vh-funding-placeholder-line" d="M7 123H303"/>}
            </svg>
            {!fundingTracked&&<span className="vh-funding-chart-label">AWAITING VERIFIED FUNDING DATA</span>}
          </div>
          <div className="vh-funding-months"><span>JAN</span><span>MAR</span><span>MAY</span><span>JUL</span><span>SEP</span><span>NOV</span></div>
          <p className="vh-discover-card-insight">
            {fundingTracked?data.funding.caption:"Funding rounds are not yet stored in the VIBR database. This chart will populate when funding records are added."}
          </p>
          <button type="button" className="vh-discover-card-action" onClick={()=>navigate("bounties")}>See opportunities <span>→</span></button>
        </article>

        <article className="vh-discover-card vh-discover-card-people" id="vh-discover-people">
          <div className="vh-discover-card-top">
            <span className="vh-discover-card-label"><Icon name="users-round" size={18}/> PEOPLE</span>
            <span className="vh-discover-card-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="vh-discover-metric">
            <strong>{loading?"—":countryCount.toLocaleString()}</strong>
            <span className="vh-discover-growth-pill">BUILDER PROFILES</span>
          </div>
          <p className="vh-discover-card-subtitle">Builders, founders and talent on VIBR</p>
          <div className="vh-discover-avatar-stack">
            {people.slice(0,4).map((person,index)=><DiscoverAvatar key={person.id} person={person} index={index}/>)}
            {!people.length&&!loading&&<span className="vh-discover-avatar vh-discover-avatar-initial">VB</span>}
          </div>
          <div className="vh-discover-people-list">
            {people.slice(0,3).map((person,index)=>(
              <div key={person.id}>
                <strong>{person.name}</strong>
                <span>{person.country||person.username||"VIBR builder"}</span>
              </div>
            ))}
            {!people.length&&!loading&&<p>New builder profiles will appear here as people join the network.</p>}
            {loading&&<p>Loading public builder profiles…</p>}
          </div>
          <p className="vh-discover-card-insight">
            {topCountry?topCountry.count.toLocaleString()+" of "+countryCount.toLocaleString()+" builder profiles are currently listed in "+topCountry.name+".":"Builder locations will appear as profiles are completed."}
          </p>
          <button type="button" className="vh-discover-card-action" onClick={()=>navigate("community")}>Browse people <span>→</span></button>
        </article>
      </div>
      <p className="vh-discover-data-note">Live VIBR profile and project data · Metrics update as the community grows. Funding analytics appear when funding-round records are available.</p>
    </section>
  );
}


function InsightsSection({ navigate }) {
  const stories=[
    {type:"INSIGHT",title:"The AI opportunity for African builders",copy:"Explore how local knowledge, skills and new tools can become useful products.",image:"/home/talkai.jpg",page:"community"},
    {type:"ECOSYSTEM",title:"Make your work visible across the network",copy:"A practical look at sharing projects, finding feedback and building in public.",image:"/home/crowd.jpg",page:"feed"},
    {type:"GUIDE",title:"From your first idea to your first collaborator",copy:"Find the people and momentum that help a promising idea move forward.",image:"/home/builders-banner.jpg",page:"collabs"}
  ];
  return (
    <section className="vh-section vh-container vh-insights-section" aria-labelledby="vh-insights-title">
      <div className="vh-section-heading">
        <div><p className="vh-section-kicker">KNOWLEDGE THAT MOVES YOU FORWARD</p><h2 id="vh-insights-title">Insights & Stories</h2><p>Ideas, perspectives and practical lessons from the world of African building.</p></div>
        <button type="button" className="vh-section-link" onClick={()=>navigate("community")}>All articles <Icon name="arrow" size={15}/></button>
      </div>
      <div className="vh-insights-grid">
        {stories.map(story=>(
          <button type="button" className="vh-insight-card" key={story.title} onClick={()=>navigate(story.page)}>
            <img src={story.image} alt="" loading="lazy"/>
            <span className="vh-insight-copy">
              <i>{story.type}</i>
              <strong>{story.title}</strong>
              <small>{story.copy}</small>
              <b>Explore story <Icon name="arrow" size={13}/></b>
            </span>
            <Icon name="bookmark" size={17}/>
          </button>
        ))}
      </div>
    </section>
  );
}

function formatNewsDate(value) {
  if (!value) return "Latest";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Latest";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function NewsSection({ navigate }) {
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/news?limit=6")
      .then((response) => response.ok ? response.json() : Promise.reject(new Error("News is not available yet")))
      .then((payload) => {
        if (active) setArticles(Array.isArray(payload.articles) ? payload.articles : []);
      })
      .catch(() => {
        if (active) setArticles([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <section className="vh-section vh-container vh-news-section" aria-labelledby="vh-news-title">
      <div className="vh-section-heading">
        <div>
          <p className="vh-section-kicker">THE VIBR BRIEFING</p>
          <h2 id="vh-news-title">The ideas, shifts and breakthroughs shaping what’s next.</h2>
          <p>Curated global technology, AI, business and African ecosystem stories for people building the future.</p>
        </div>
        <span className="vh-news-live-label"><i /> GLOBAL SIGNAL</span>
      </div>
      {loading ? (
        <div className="vh-news-grid is-loading">
          <div className="vh-news-feature-skeleton" />
          <div className="vh-news-side-skeleton"><i /><i /><i /></div>
        </div>
      ) : articles.length ? (
        <div className="vh-news-grid">
          <a
            className="vh-news-feature"
            href={articles[0].canonical_url || "#"}
            target={articles[0].origin_type === "vibr" ? undefined : "_blank"}
            rel={articles[0].origin_type === "vibr" ? undefined : "noreferrer"}
            onClick={event => {
              if (articles[0].origin_type === "vibr") {
                event.preventDefault();
                setSelectedArticle(articles[0]);
              }
            }}
          >
            <span className="vh-news-feature-meta"><i>{articles[0].category || "VIBR NEWS"}</i><b>{formatNewsDate(articles[0].published_at)}</b></span>
            <span className="vh-news-feature-title">{articles[0].title}</span>
            <span className="vh-news-feature-summary">{articles[0].summary || "Read the latest development and what it could mean for builders across the ecosystem."}</span>
            <span className="vh-news-feature-source">{articles[0].source_name || "Source"} <span>·</span> {articles[0].origin_type === "vibr" ? "Read update" : "Read original"} <Icon name="arrow" size={15} /></span>
          </a>
          <div className="vh-news-side">
            {articles.slice(1, 6).map((article) => (
              <a
                className="vh-news-item"
                href={article.canonical_url || "#"}
                target={article.origin_type === "vibr" ? undefined : "_blank"}
                rel={article.origin_type === "vibr" ? undefined : "noreferrer"}
                key={article.id || article.canonical_url}
                onClick={event => {
                  if (article.origin_type === "vibr") {
                    event.preventDefault();
                    setSelectedArticle(article);
                  }
                }}
              >
                <span className="vh-news-item-meta"><i>{article.category || "NEWS"}</i><small>{formatNewsDate(article.published_at)}</small></span>
                <strong>{article.title}</strong>
                <span>{article.source_name || "Source"} <Icon name="arrow" size={13} /></span>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <div className="vh-news-empty">
          <div className="vh-news-empty-mark"><Icon name="globe" size={24} /></div>
          <div><strong>Global signals, selected for builders.</strong><p>The VIBR News Engine will bring trusted technology, AI, business and African innovation headlines into this space.</p></div>
          <button type="button" onClick={() => navigate("account-signup")}>Join VIBR <Icon name="arrow" size={14} /></button>
        </div>
      )}
      <div className="vh-news-footer"><span>HEADLINES LINK TO THEIR ORIGINAL PUBLISHERS</span><span>AI · TECHNOLOGY · BUSINESS · AFRICA</span></div>
      {selectedArticle && (
        <div className="vh-news-modal-backdrop" role="presentation" onClick={() => setSelectedArticle(null)}>
          <article className="vh-news-modal" role="dialog" aria-modal="true" aria-labelledby="vh-news-modal-title" onClick={event => event.stopPropagation()}>
            <span className="vh-news-modal-kicker">VIBR NEWSROOM · PLATFORM UPDATE</span>
            <button type="button" className="vh-news-modal-close" onClick={() => setSelectedArticle(null)} aria-label="Close article">×</button>
            <h3 id="vh-news-modal-title">{selectedArticle.title}</h3>
            <p>{selectedArticle.summary}</p>
            <span className="vh-news-modal-date">{formatNewsDate(selectedArticle.published_at)}</span>
          </article>
        </div>
      )}
    </section>
  );
}


function formatPulsePrice(value,currency) {
  const number=Number(value);
  if(!Number.isFinite(number))return "—";
  const fraction=number>=1000?2:number>=1?2:4;
  const formatted=number.toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:fraction});
  return (currency?currency+" ":"")+formatted;
}

function PulseGlyph({type}) {
  const common={fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round"};
  let drawing;
  switch(type){
    case "projects":
      drawing=<><path d="m12 2 3 7-3 3-3-3 3-7Z"/><path d="m9 9-5 1 3 4-1 5 6-3 6 3-1-5 3-4-5-1"/><path d="m12 12 0 10"/></>;
      break;
    case "builders":
    case "connections":
      drawing=<><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1"/><path d="M16 5a3 3 0 0 1 0 6M18 14a4 4 0 0 1 3 4v2"/></>;
      break;
    case "discussions":
      drawing=<><path d="M4 5.5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/></>;
      break;
    case "votes":
      drawing=<><path d="M4 20V11h4v9M10 20V5h4v15M16 20V8h4v12"/><path d="M2 21h20"/></>;
      break;
    case "collaborations":
      drawing=<><path d="M8 8 4 12l4 4M16 8l4 4-4 4M13 5l-2 14"/></>;
      break;
    case "bounties":
      drawing=<><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></>;
      break;
    case "challenges":
      drawing=<><path d="M8 4h8v4a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 12v5M8 21h8M10 17h4"/></>;
      break;
    case "news":
      drawing=<><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></>;
      break;
    default:
      drawing=<><circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/></>;
  }
  return <svg className={"vh-pulse-glyph is-"+type} viewBox="0 0 24 24" aria-hidden="true" {...common}>{drawing}</svg>;
}

function shufflePulseItems(items) {
  const output=[...items];
  for(let index=output.length-1;index>0;index--){
    const swap=Math.floor(Math.random()*(index+1));
    [output[index],output[swap]]=[output[swap],output[index]];
  }
  return output;
}

function MarketPulseTicker({navigate}) {
  const [market,setMarket]=useState(null);
  const [loading,setLoading]=useState(true);
  const [orderedItems,setOrderedItems]=useState([]);

  useEffect(()=>{
    let active=true;
    let timer;
    const load=async()=>{
      try{
        const response=await fetch("/api/market-pulse",{headers:{Accept:"application/json"}});
        const payload=await response.json().catch(()=>({}));
        if(!response.ok)throw new Error(payload.error||"VIBR Pulse is unavailable");
        if(active)setMarket(payload);
      }catch(error){
        if(active)setMarket(current=>current||{enabled:true,tickerItems:[],providerConfigured:false,loadError:true});
      }finally{
        if(active)setLoading(false);
      }
    };
    load();
    timer=window.setInterval(load,60000);
    return ()=>{
      active=false;
      if(timer)window.clearInterval(timer);
    };
  },[]);

  const items=useMemo(()=>Array.isArray(market?.tickerItems)?market.tickerItems:[],[market?.tickerItems]);
  const randomize=market?.tickerRandomize!==false;
  const rotationSeconds=Math.max(10,Math.min(120,Number(market?.tickerRotationSeconds)||24));
  const itemLimit=Math.max(12,Math.min(50,Number(market?.tickerMaxItems)||32));

  useEffect(()=>{
    const visible=items.slice(0,itemLimit);
    setOrderedItems(randomize?shufflePulseItems(visible):visible);
    if(!randomize||visible.length<2)return undefined;
    const timer=window.setInterval(()=>{
      setOrderedItems(current=>shufflePulseItems(current.length?current:visible));
    },rotationSeconds*1000);
    return ()=>window.clearInterval(timer);
  },[items,itemLimit,randomize,rotationSeconds]);

  if(market?.enabled===false)return null;
  const hasMarkets=orderedItems.some(item=>item.type==="market");
  const tickerContent=orderedItems.length>0;
  const duration=Math.max(45,orderedItems.length*3.2);
  const tickerStyle={"--vh-market-duration":duration+"s"};

  const renderItem=(item,index,copy=false)=>{
    const marketItem=item.type==="market";
    const marketChange=item.changePct===null||item.changePct===undefined?null:Number(item.changePct);
    const price=marketItem?formatPulsePrice(item.price,item.currency):null;
    const shortCategory={
      projects:"PROJECT",
      discussions:"DISCUSSION",
      votes:"VOTE",
      connections:"CONNECTION",
      collaborations:"COLLAB",
      bounties:"BOUNTY",
      challenges:"HACKATHON",
      builders:"BUILDER",
      news:"VIBR NEWS"
    };
    const category=marketItem?(item.market||"MARKET"):(shortCategory[item.type]||item.category||"UPDATE");
    const content=(
      <>
        {marketItem
          ? <span className="vh-pulse-kind is-market">{category}</span>
          : <PulseGlyph type={item.type}/>}
        {!marketItem&&<span className={"vh-pulse-category is-"+item.type}>{category}</span>}
        <span className="vh-pulse-title" title={item.title||item.label||item.symbol}>
          {item.title||item.label||item.symbol}
        </span>
        {marketItem&&(
          <span className="vh-pulse-market-values">
            <b>{price}</b>
            <i className={marketChange>0?"is-up":marketChange<0?"is-down":""}>
              {marketChange===null?"—":(marketChange>0?"▲ ":marketChange<0?"▼ ":"• ")+Math.abs(marketChange).toFixed(2)+"%"}
            </i>
            {item.stale&&<em>STALE</em>}
          </span>
        )}
      </>
    );
    const key=(copy?"copy-":"")+item.id+"-"+index;
    return marketItem||copy||!item.page?(
      <div className={"vh-pulse-item "+(marketItem?"is-market":"")} key={key}>{content}</div>
    ):(
      <button type="button" className={"vh-pulse-item is-clickable is-"+item.type} key={key} onClick={()=>navigate(item.page)}>
        {content}
      </button>
    );
  };

  return (
    <section className="vh-market-pulse vh-pulse-expanded" aria-label="VIBR live market and community ticker">
      <div className="vh-market-pulse-inner">
        <div className="vh-market-label">
          <svg className="vh-pulse-bolt" viewBox="0 0 20 24" aria-hidden="true">
            <path d="M11.7 1.5 3.1 13h5.6l-.7 9.5L17 9.9h-5.8l.5-8.4Z" fill="currentColor"/>
          </svg>
          <strong className="vh-pulse-brand">VIBR LIVE PULSE</strong>
          <span className="vh-pulse-updating"><i/>LIVE · UPDATING</span>
        </div>
        <div className="vh-market-window">
          {tickerContent?(
            <div className="vh-market-track" style={tickerStyle}>
              <div className="vh-market-group">
                {orderedItems.map((item,index)=>renderItem(item,index,false))}
              </div>
              <div className="vh-market-group" aria-hidden="true">
                {orderedItems.map((item,index)=>renderItem(item,index,true))}
              </div>
            </div>
          ):(
            <div className="vh-market-empty">
              <span>{loading?"Connecting to VIBR activity…":"New projects and community activity will appear here as they happen."}</span>
              <i>VIBR COMMUNITY PULSE</i>
            </div>
          )}
        </div>
      </div>
      {hasMarkets&&<div className="vh-market-attribution">African equity prices are 15-minute delayed · Market data provided by MyStocks Africa</div>}
    </section>
  );
}

export default function LandingPage({ navigate }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchHint, setSearchHint] = useState("");
  const [typedHeadline, setTypedHeadline] = useState("");
  const [posts, setPosts] = useState([]);
  const [homepageStats, setHomepageStats] = useState(null);
  const [homepageOpportunities, setHomepageOpportunities] = useState([]);
  const [spotlightBuilders, setSpotlightBuilders] = useState([]);
  const [discoverData, setDiscoverData] = useState(null);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const go = (page) => {
    setMenuOpen(false);
    navigate(page);
  };

  useEffect(() => {
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setTypedHeadline(HERO_HEADLINE_END);
      return undefined;
    }
    let characterIndex = 0;
    let timer;
    const typeHeadline = () => {
      characterIndex += 1;
      setTypedHeadline(HERO_HEADLINE_END.slice(0, characterIndex));
      if (characterIndex < HERO_HEADLINE_END.length) timer = window.setTimeout(typeHeadline, 78);
    };
    timer = window.setTimeout(typeHeadline, 360);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hints = [
      "Try “AI startups in Africa”",
      "Search people, projects or skills",
      "Find fintech builders in Lagos",
    ];
    if (reducedMotion) {
      setSearchHint("Search people, projects or skills...");
      return undefined;
    }
    let hintIndex = 0;
    let characterIndex = 0;
    let timer;
    const typeHint = () => {
      const hint = hints[hintIndex];
      characterIndex += 1;
      setSearchHint(hint.slice(0, characterIndex));
      if (characterIndex >= hint.length) {
        timer = window.setTimeout(() => {
          hintIndex = (hintIndex + 1) % hints.length;
          characterIndex = 0;
          setSearchHint("");
          timer = window.setTimeout(typeHint, 240);
        }, 1500);
      } else {
        timer = window.setTimeout(typeHint, 62);
      }
    };
    timer = window.setTimeout(typeHint, 1100);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/homepage")
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Homepage data could not be loaded")))
      .then(payload => {
        if (!active) return;
        setHomepageStats(payload.stats || null);
        setHomepageOpportunities(Array.isArray(payload.opportunities) ? payload.opportunities : []);
        setSpotlightBuilders(Array.isArray(payload.builders) ? payload.builders : []);
        setDiscoverData(payload.discover || null);
        setPosts(Array.isArray(payload.projects) ? payload.projects.map(toHomePost).filter(Boolean) : []);
      })
      .catch(() => {
        if (active) {
          setHomepageStats(null);
          setHomepageOpportunities([]);
          setSpotlightBuilders([]);
          setDiscoverData(null);
          setPosts([]);
        }
      })
      .finally(() => { if (active) setLoadingPosts(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return posts;
    return posts.filter((post) => [
      post.title, post.description, post.author, post.country, ...post.tags,
    ].join(" ").toLowerCase().includes(term));
  }, [posts, search]);

  const submitSearch = (event) => {
    event.preventDefault();
    const latest = document.getElementById("vh-latest-title");
    if (latest) latest.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusSearch = () => {
    const field = document.getElementById("vh-home-search");
    if (field) field.focus();
  };

  const liveFeedPosts = filteredPosts.slice(0, 3);

  return (
    <div className="vh">
      <header className="vh-header">
        <div className="vh-header-inner">
          <div className="vh-brand-group">
            <Brand onClick={() => go("landing")} />
            <span className="vh-brand-divider" aria-hidden="true" />
            <span className="vh-brand-caption">The African Builders Network</span>
          </div>

          <nav id="vh-main-nav" className={menuOpen ? "vh-nav is-open" : "vh-nav"} aria-label="Main navigation">
            {NAV.map(([label, page]) => (
              <button key={label} type="button" onClick={() => go(page)}>{label}</button>
            ))}
            <button type="button" className="vh-mobile-login" onClick={() => go("account-login")}>Sign in</button>
          </nav>

          <div className="vh-header-actions">
            <button type="button" className="vh-search-trigger" onClick={focusSearch} aria-label="Focus homepage search">
              <Icon name="search" size={20} />
            </button>
            <button type="button" className="vh-signin" onClick={() => go("account-login")}>Sign in</button>
            <button type="button" className="vh-join" onClick={() => go("account-signup")}>Join VIBR <Icon name="arrow" size={15} /></button>
            <button
              type="button"
              className={menuOpen ? "vh-menu is-open" : "vh-menu"}
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="vh-main-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon name={menuOpen ? "close" : "menu"} size={21} />
            </button>
          </div>
        </div>
      </header>

      <MarketPulseTicker navigate={go}/>

      <div className="vh-network-strip" aria-label="Explore the VIBR network">
        <div className="vh-network-strip-inner">
          <span className="vh-strip-label"><i /> VIBR NETWORK</span>
          <span>Projects worth exploring</span><b>·</b>
          <span>People worth meeting</span><b>·</b>
          <span>Opportunities worth taking</span><b>·</b>
          <span>Ideas worth sharing</span>
        </div>
      </div>

      <main id="main-content">
        <section className="vh-hero vh-container" aria-labelledby="vh-headline">
          <div className="vh-hero-copy">
            <HeroGlobe />
            <p className="vh-eyebrow"><span>AFRICA BUILDS HERE</span><i /> <span>BUILD</span><i /> <span>CONNECT</span><i /> <span>GROW</span></p>
            <h1 id="vh-headline">Africa’s next big thing<br/>starts on <em className="vh-headline-word"><span className="vh-headline-typed">{typedHeadline}</span><span className="vh-headline-reserve" aria-hidden="true">VIBR.</span><i aria-hidden="true" /></em></h1>
            <p className="vh-hero-lede">A community for African builders, creators, startups and investors. Discover people, projects, opportunities and build what matters.</p>

            <form className="vh-search-form" onSubmit={submitSearch} role="search">
              <Icon name="search" size={19} />
              <input
                id="vh-home-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={searchHint || "Search people, projects, skills and ideas..."}
                aria-label="Filter recent projects and conversations"
              />
              <button type="submit">Search <Icon name="arrow" size={15} /></button>
            </form>

            <div className="vh-popular">
              <span>Explore by interest</span>
              {TOPICS.map((topic) => (
                <button key={topic} type="button" onClick={() => { setSearch(topic); focusSearch(); }}>{topic}</button>
              ))}
            </div>
            <div className="vh-hero-actions">
              <button type="button" className="vh-primary-button" onClick={() => go("account-signup")}>Join the community <Icon name="arrow" size={16} /></button>
              <button type="button" className="vh-text-button" onClick={() => go("feed")}>Explore VIBR <Icon name="arrow" size={15} /></button>
            </div>
          </div>

          <div className="vh-hero-visual">
            <AfricaDots />
            <div className="vh-hero-photo-wrap">
              <img
                className="vh-hero-photo"
                src={HERO_SRC}
                srcSet={HERO_SRCSET}
                sizes="(max-width: 800px) 100vw, 54vw"
                width="2400"
                height="1600"
                alt="African professionals collaborating around a laptop."
                fetchPriority="high"
              />
              <div className="vh-photo-caption vh-photo-join-card">
                <div className="vh-photo-join-row">
                  <span className="vh-caption-mark"><Icon name="users" size={19} /></span>
                  <span><strong>Join builders across Africa</strong><small>Find your people. Make your next move.</small></span>
                </div>
                <ul>
                  <li><i>✓</i> Showcase your project</li>
                  <li><i>✓</i> Find collaborators</li>
                  <li><i>✓</i> Access opportunities</li>
                  <li><i>✓</i> Grow your network</li>
                </ul>
                <button type="button" onClick={() => go("account-signup")}>Join the Community <Icon name="arrow" size={14}/></button>
              </div>
            </div>
            <div className="vh-visual-note"><span>01</span><span>THE NEXT WAVE IS ALREADY BUILDING</span></div>
          </div>
        </section>

        <MetricStrip stats={homepageStats}/>

        <LatestDashboard
          posts={filteredPosts}
          opportunities={homepageOpportunities}
          onPost={postId=>go("post-"+postId)}
          navigate={go}
          loading={loadingPosts}
        />
        {search.trim() && (
          <div className="vh-search-feedback vh-container">
            Showing matching homepage projects for <strong>“{search.trim()}”</strong>.
            <button type="button" onClick={() => setSearch("")}>Clear search</button>
          </div>
        )}

        <NewsSection navigate={go} />

        <DiscoverDashboard data={discoverData} loading={loadingPosts} navigate={go}/>
        <InsightsSection navigate={go}/>
        <section className="vh-section vh-container vh-pillars-section" aria-labelledby="vh-pillars-title">
          <div className="vh-section-heading">
            <div><p className="vh-section-kicker">ONE NETWORK. SIX WAYS FORWARD.</p><h2 id="vh-pillars-title">Everything you need to turn ambition into momentum.</h2><p>VIBR brings the people, tools and opportunities around your next move into one connected place.</p></div>
            <button type="button" className="vh-section-link" onClick={() => go("account-signup")}>Find your place <Icon name="arrow" size={15} /></button>
          </div>
          <div className="vh-pillar-grid">
            {PILLARS.map((item) => <PillarCard key={item.number} item={item} onOpen={() => go(item.page)} />)}
          </div>
        </section>

        <section className="vh-section vh-container vh-how-section" aria-labelledby="vh-how-title">
          <div className="vh-how-intro">
            <p className="vh-section-kicker">SIMPLE BY DESIGN</p>
            <h2 id="vh-how-title">From first idea to real-world impact.</h2>
            <p>Start where you are. VIBR helps you make the next connection, find the next opportunity and keep moving.</p>
          </div>
          <div className="vh-how-steps">
            <article><span>01</span><Icon name="users" size={22} /><strong>Create your presence</strong><p>Set up your profile and show the community what you do, what you’re building and where you want to go.</p></article>
            <article><span>02</span><Icon name="layers" size={22} /><strong>Put your work out there</strong><p>Share projects, join conversations and make your skills and ideas easier to discover.</p></article>
            <article><span>03</span><Icon name="rocket" size={22} /><strong>Make things happen</strong><p>Find collaborators, opportunities, knowledge and the momentum to ship your next move.</p></article>
          </div>
        </section>

        <section className="vh-section vh-container vh-audience-section" aria-label="Who VIBR is for">
          <div className="vh-audience-card">
            <span>FOR BUILDERS</span><strong>Make your work visible.</strong><p>Share projects, find your people and unlock new opportunities.</p><button type="button" onClick={() => go("account-signup")}>Join as a builder <Icon name="arrow" size={14} /></button>
          </div>
          <div className="vh-audience-card">
            <span>FOR COMPANIES</span><strong>Meet the people who can build it.</strong><p>Discover talent, post challenges and connect with ambitious teams.</p><button type="button" onClick={() => go("company-signup")}>For companies <Icon name="arrow" size={14} /></button>
          </div>
          <div className="vh-audience-card">
            <span>FOR INVESTORS</span><strong>Find the next wave early.</strong><p>Explore founders, promising projects and opportunities across the ecosystem.</p><button type="button" onClick={() => go("investor-signup")}>For investors <Icon name="arrow" size={14} /></button>
          </div>
        </section>

        <section className="vh-section vh-container vh-builder-section" aria-labelledby="vh-build-title">
          <div className="vh-builder-banner">
            <div className="vh-builder-copy">
              <p className="vh-section-kicker">BUILT FOR THE DOERS</p>
              <h2 id="vh-build-title">Your next chapter starts with a connection.</h2>
              <p>Whether you’re starting from an idea, growing a product or looking for your next teammate, there’s a place for you on VIBR.</p>
            </div>
            <div className="vh-builder-actions">
              <button type="button" className="vh-primary-button" onClick={() => go("account-signup")}>Create your profile <Icon name="arrow" size={16} /></button>
              <button type="button" className="vh-builder-secondary" onClick={() => go("collabs")}>Find collaborators</button>
            </div>
            <div className="vh-builder-pattern" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
          </div>
        </section>
      </main>

      <footer className="vh-footer">
        <div className="vh-footer-main vh-container">
          <div className="vh-footer-brand">
            <Brand onClick={() => go("landing")} />
            <p>The African Builders Network. A place to share what you’re making, meet your people and grow what’s next.</p>
          </div>
          <div className="vh-footer-column"><strong>Explore</strong><button onClick={() => go("feed")}>Projects & ideas</button><button onClick={() => go("leaderboard")}>People</button><button onClick={() => go("collabs")}>Collaborations</button></div>
          <div className="vh-footer-column"><strong>Get involved</strong><button onClick={() => go("bounties")}>Bounties</button><button onClick={() => go("hackathons")}>Hackathons</button><button onClick={() => go("community")}>Community</button></div>
          <div className="vh-footer-column"><strong>Your account</strong><button onClick={() => go("account-signup")}>Join VIBR</button><button onClick={() => go("account-login")}>Sign in</button><button onClick={() => go("leaderboard")}>Leaderboard</button></div>
          <div className="vh-footer-cta"><span>READY TO BUILD?</span><strong>Bring your next idea to VIBR.</strong><button type="button" onClick={() => go("account-signup")}>Join the network <Icon name="arrow" size={15} /></button></div>
        </div>
        <div className="vh-footer-bottom vh-container"><span>© {new Date().getFullYear()} VIBR. All rights reserved.</span><span>BUILD · COLLABORATE · GROW</span><span>The African Builders Network</span></div>
      </footer>
    </div>
  );
}
