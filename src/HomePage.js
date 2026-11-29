import { useEffect, useMemo, useState } from "react";
import "./HomePage.css";
import "./HomeFlagship.css";
import "./HomeDark.css";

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

function displayCount(value) {
  return value == null ? "—" : Number(value).toLocaleString();
}

function MetricStrip({ stats, discover }) {
  const metrics = [
    { key: "projects", label: "Projects", icon: "layers", value: stats?.projects },
    { key: "investors", label: "Investors", icon: "users-round", value: discover?.investors },
    { key: "builders", label: "Builders", icon: "users", value: stats?.builders },
    { key: "collaborations", label: "Collaborations", icon: "handshake", value: stats?.collaborations },
    { key: "opportunities", label: "Opportunities", icon: "zap", value: stats?.opportunities },
    { key: "countries", label: "African countries", icon: "globe", value: stats?.countries },
  ];
  return (
    <section className="vh-metric-strip vh-container vh-dark-metrics" aria-label="VIBR live platform metrics">
      {metrics.map(metric => (
        <div className="vh-metric" key={metric.key}>
          <span className="vh-metric-icon"><Icon name={metric.icon} size={23}/></span>
          <span className="vh-metric-copy">
            <strong>{displayCount(metric.value)}</strong>
            <small>{metric.label}</small>
          </span>
        </div>
      ))}
    </section>
  );
}

function DiscoverAvatar({ person, index=0 }) {
  const initials=String(person?.name||"VB").trim().split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]).join("").toUpperCase();
  return person?.avatar_url
    ? <img className="vh-discover-avatar" src={person.avatar_url} alt={person.name||"VIBR builder"} loading="lazy"/>
    : <span className={"vh-discover-avatar vh-discover-avatar-initial avatar-tone-"+(index%4)} aria-label={person?.name||"VIBR builder"}>{initials||"VB"}</span>;
}

function DiscoverDashboard({ data, loading, navigate }) {
  const sectors=Array.isArray(data?.sectors)?data.sectors:[];
  const topicConfig=[
    {name:"AI & Data",icon:"zap",tone:"violet"},
    {name:"Fintech",icon:"database",tone:"blue"},
    {name:"HealthTech",icon:"users-round",tone:"pink"},
    {name:"EdTech",icon:"book",tone:"violet"},
    {name:"Climate",icon:"globe",tone:"green"},
    {name:"SaaS",icon:"layers",tone:"blue"}
  ];
  const countFor=name=>{
    const sourceName=name==="Climate"?"ClimateTech":name;
    const row=sectors.find(item=>String(item.name||"").toLowerCase()===sourceName.toLowerCase());
    return row?Number(row.count||0):0;
  };
  return (
    <section className="vh-section vh-container vh-dark-discover" aria-labelledby="vh-discover-heading">
      <div className="vh-dark-section-heading">
        <div>
          <p className="vh-section-kicker">EXPLORE VIBR</p>
          <h2 id="vh-discover-heading">Discover by interest</h2>
          <p>Find startups, people and opportunities across Africa’s fastest-growing sectors.</p>
        </div>
        <button type="button" className="vh-dark-soft-button" onClick={()=>navigate("feed")}>Explore all sectors <Icon name="arrow" size={15}/></button>
      </div>
      <div className="vh-dark-category-grid">
        {topicConfig.map(topic=>{
          const count=countFor(topic.name);
          return (
            <button type="button" key={topic.name} className={"vh-dark-category tone-"+topic.tone} onClick={()=>navigate("feed")}>
              <span className="vh-dark-category-icon"><Icon name={topic.icon} size={24}/></span>
              <strong>{topic.name}</strong>
              <small>{loading?"Loading projects…":count?count.toLocaleString()+" tagged projects":"Explore projects"}</small>
              <span className="vh-dark-category-arrow">↗</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function FeaturedCommunitySection({ posts, data, loading, onPost, navigate }) {
  const people=Array.isArray(data?.recentPeople)?data.recentPeople:[];
  const projects=(posts||[]).slice(0,3);
  return (
    <section id="vh-latest-title" className="vh-section vh-container vh-dark-featured-community" aria-label="Featured projects and VIBR people">
      <div className="vh-dark-featured">
        <div className="vh-dark-section-heading">
          <div>
            <p className="vh-section-kicker">FEATURED PROJECTS</p>
            <h2>African projects to watch</h2>
            <p>Products, experiments and ideas shared by builders across the network.</p>
          </div>
          <button type="button" className="vh-dark-inline-link" onClick={()=>navigate("feed")}>View all projects <Icon name="arrow" size={14}/></button>
        </div>
        <div className="vh-dark-project-grid">
          {loading?(
            <div className="vh-dark-project-skeleton"><i/><i/><i/></div>
          ):projects.length?projects.map((post,index)=>(
            <button type="button" className={"vh-dark-project-card project-tone-"+index} key={post.id} onClick={()=>onPost(post.id)}>
              <span className="vh-dark-project-icon"><Icon name={index===1?"rocket":index===2?"book":"layers"} size={24}/></span>
              <span className="vh-dark-project-copy">
                <strong>{post.title}</strong>
                <small>{post.description||("Shared by "+post.author)}</small>
                <span>{post.tags.slice(0,2).map(tag=><i key={tag}>{tag}</i>)}{post.country&&<i>{post.country}</i>}</span>
              </span>
              <b>↗</b>
            </button>
          )):(
            <div className="vh-dark-project-empty">
              <span><Icon name="layers" size={24}/></span>
              <strong>Your next project belongs here.</strong>
              <p>Share what you are building and help the community discover it.</p>
              <button type="button" onClick={()=>navigate("account-signup")}>Share a project <Icon name="arrow" size={13}/></button>
            </div>
          )}
        </div>
      </div>

      <div className="vh-dark-people">
        <div className="vh-dark-section-heading">
          <div>
            <p className="vh-section-kicker">THE PEOPLE</p>
            <h2>Meet African builders</h2>
            <p>Founders, creators and operators building across the continent.</p>
          </div>
          <button type="button" className="vh-dark-inline-link" onClick={()=>navigate("leaderboard")}>Meet the community <Icon name="arrow" size={14}/></button>
        </div>
        <div className="vh-dark-people-grid">
          {people.slice(0,4).map((person,index)=>(
            <button type="button" className="vh-dark-person" key={person.id} onClick={()=>navigate("leaderboard")}>
              <DiscoverAvatar person={person} index={index}/>
              <strong>{person.name}</strong>
              <small>{person.country||"VIBR builder"}</small>
            </button>
          ))}
          {!people.length&&!loading&&(
            <div className="vh-dark-person-empty">New builders will appear here as they join VIBR.</div>
          )}
        </div>
        <div className="vh-dark-people-bottom">
          <span>{Number(data?.people||0).toLocaleString()} builder profiles in the network</span>
          <button type="button" onClick={()=>navigate("leaderboard")}>Explore people <Icon name="arrow" size={14}/></button>
        </div>
      </div>
    </section>
  );
}

function OpportunitiesShowcase({ opportunities, loading, navigate }) {
  const items=(opportunities||[]).slice(0,4);
  return (
    <section className="vh-section vh-container vh-dark-opportunities" aria-labelledby="vh-opportunities-heading">
      <div className="vh-dark-section-heading">
        <div>
          <p className="vh-section-kicker">OPPORTUNITIES</p>
          <h2 id="vh-opportunities-heading">Find your next opportunity</h2>
          <p>Funding, partnerships, talent and programmes to move your work forward.</p>
        </div>
        <button type="button" className="vh-dark-soft-button" onClick={()=>navigate("bounties")}>Explore all opportunities <Icon name="arrow" size={15}/></button>
      </div>
      <div className="vh-dark-opportunity-grid">
        {loading?(
          <div className="vh-dark-opportunity-loading"><i/><i/><i/></div>
        ):items.length?items.map((item,index)=>(
          <button type="button" className="vh-dark-opportunity-card" key={item.id} onClick={()=>navigate(item.page||"bounties")}>
            <span className="vh-dark-opportunity-icon"><Icon name={item.kind==="Collaboration"?"users":item.kind==="Grant / Challenge"?"rocket":"briefcase"} size={21}/></span>
            <span className="vh-dark-opportunity-copy">
              <strong>{item.displayTitle}</strong>
              <small>{item.detail||item.kind}</small>
            </span>
            <span className="vh-dark-opportunity-tag">{item.kind==="Collaboration"?"PARTNER":item.kind==="Grant / Challenge"?"PROGRAM":"OPEN"}</span>
            <span className="vh-dark-opportunity-arrow">↗</span>
          </button>
        )):(
          <div className="vh-dark-opportunity-empty">
            <strong>New opportunities are on the way.</strong>
            <p>Browse the VIBR opportunity board or share a challenge with the community.</p>
            <button type="button" onClick={()=>navigate("bounties")}>Explore the board <Icon name="arrow" size={13}/></button>
          </div>
        )}
      </div>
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
        setDiscoverData(payload.discover || null);
        setPosts(Array.isArray(payload.projects) ? payload.projects.map(toHomePost).filter(Boolean) : []);
      })
      .catch(() => {
        if (active) {
          setHomepageStats(null);
          setHomepageOpportunities([]);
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


  return (
    <div className="vh vh-dark">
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
            <div className="vh-hero-character-stage">
              <div className="vh-character-orbit" aria-hidden="true"/>
              <div className="vh-character-glow" aria-hidden="true"/>
              <img
                className="vh-hero-character"
                src="/home/vibr-hero-character.webp"
                width="220"
                height="252"
                alt="VIBR character: an African young builder wearing signature violet headphones."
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

        <MetricStrip stats={homepageStats} discover={discoverData}/>

        <DiscoverDashboard data={discoverData} loading={loadingPosts} navigate={go}/>
        <FeaturedCommunitySection
          posts={filteredPosts}
          data={discoverData}
          loading={loadingPosts}
          onPost={postId=>go("post-"+postId)}
          navigate={go}
        />
        <OpportunitiesShowcase opportunities={homepageOpportunities} loading={loadingPosts} navigate={go}/>
        {search.trim() && (
          <div className="vh-search-feedback vh-container">
            Showing matching homepage projects for <strong>“{search.trim()}”</strong>.
            <button type="button" onClick={() => setSearch("")}>Clear search</button>
          </div>
        )}
        <NewsSection navigate={go}/>
        <InsightsSection navigate={go}/>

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
