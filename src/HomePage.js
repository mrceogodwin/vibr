import { useEffect, useMemo, useState } from "react";
import "./HomePage.css";

const NAV = [
  ["Explore", "feed"],
  ["Projects", "feed"],
  ["People", "leaderboard"],
  ["Opportunities", "bounties"],
  ["Resources", "hackathons"],
  ["Community", "community"],
];

const TOPICS = ["AI & Data", "Fintech", "HealthTech", "EdTech", "Climate", "SaaS"];

const ECOSYSTEM = [
  { title: "People", copy: "Meet builders and find your next collaborator.", page: "leaderboard", icon: "users" },
  { title: "Projects", copy: "Explore what African builders are creating.", page: "feed", icon: "layers" },
  { title: "Collaborations", copy: "Find co-founders, teammates and creative partners.", page: "collabs", icon: "handshake" },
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
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
    handshake: <><path d="m3 12 4-4 4 1 2-2 4 1 4 4-3 3-3-2-3 3-3-2-3 2-3-4Z" /><path d="m7 8 3-3 4 1 3-1 3 3" /><path d="m10 14 2 2m1-3 2 2" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" /><path d="M4 6v16M8 7h8M8 11h8" /></>,
    message: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.5 8.5 0 0 1-3.5-.7L4 20l1.3-3.8A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7Z" /><path d="M8 11h8M8 14h5" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
    rocket: <><path d="M5 15c-1.5 0-2.5 1-3 3 2 0 3-.5 3-2" /><path d="M8 14 5 11c2-4 6-7 14-8-1 8-4 12-8 14l-3-3Z" /><circle cx="15" cy="9" r="1.5" /><path d="m8 16-1 5 4-3" /></>,
    chart: <><path d="M4 20V11h4v9M10 20V5h4v15M16 20V8h4v12" /></>,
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

function timeAgo(value) {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + "m ago";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + "h ago";
  const days = Math.floor(hours / 24);
  if (days < 7) return days + "d ago";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

function toHomePost(post, index) {
  if (!post || typeof post !== "object") return null;
  const profile = post.profiles || post.profile || {};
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

function ProjectRow({ post, onOpen }) {
  return (
    <button type="button" className="vh-project-row" onClick={onOpen}>
      <ProfileThumb post={post} />
      <span className="vh-row-main">
        <strong>{post.title}</strong>
        <small>{post.description || "Shared by " + post.author}</small>
        <span className="vh-row-tags">
          {post.tags.map((tag) => <i key={tag}>{tag}</i>)}
          {post.country && <i>{post.country}</i>}
        </span>
      </span>
      <span className="vh-row-end"><Icon name="arrow" size={15} /></span>
    </button>
  );
}

function DiscussionRow({ post, onOpen }) {
  return (
    <button type="button" className="vh-discussion-row" onClick={onOpen}>
      <ProfileThumb post={post} size="sm" />
      <span className="vh-row-main">
        <strong>{post.title}</strong>
        <small>{post.author} <span>·</span> {post.comments} {post.comments === 1 ? "reply" : "replies"} <span>·</span> {timeAgo(post.createdAt)}</small>
      </span>
      <span className="vh-reply-count"><Icon name="message" size={13} />{post.comments}</span>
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

export default function LandingPage({ navigate, getPosts }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const go = (page) => {
    setMenuOpen(false);
    navigate(page);
  };

  useEffect(() => {
    let active = true;
    if (typeof getPosts !== "function") {
      setLoadingPosts(false);
      return undefined;
    }
    getPosts({ limit: 9, offset: 0 })
      .then((rows) => {
        if (!active) return;
        const list = Array.isArray(rows) ? rows.map(toHomePost).filter(Boolean) : [];
        setPosts(list);
      })
      .catch(() => {
        if (active) setPosts([]);
      })
      .finally(() => {
        if (active) setLoadingPosts(false);
      });
    return () => { active = false; };
  }, [getPosts]);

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

  const recentProjects = filteredPosts.slice(0, 3);
  const conversations = [...filteredPosts].sort((a, b) => b.comments - a.comments).slice(0, 3);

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
            <p className="vh-eyebrow"><span>BUILD</span><i /> <span>COLLABORATE</span><i /> <span>GROW</span></p>
            <h1 id="vh-headline">Africa’s next big thing starts on <em>VIBR.</em></h1>
            <p className="vh-hero-lede">A home for Africa’s builders, creators and founders. Share what you’re making, meet people who can help, and find your next opportunity.</p>

            <form className="vh-search-form" onSubmit={submitSearch} role="search">
              <Icon name="search" size={19} />
              <input
                id="vh-home-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Filter recent projects and conversations..."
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
              <div className="vh-photo-caption">
                <span className="vh-caption-mark"><Icon name="users" size={19} /></span>
                <span><strong>Made for people who build.</strong><small>Connect across ideas, skills and borders.</small></span>
              </div>
            </div>
            <div className="vh-visual-note"><span>01</span><span>THE NEXT WAVE IS ALREADY BUILDING</span></div>
          </div>
        </section>

        <section className="vh-value-strip vh-container" aria-label="What you can do on VIBR">
          <div><span><Icon name="layers" size={21} /></span><strong>Show your work</strong><small>Share projects and ideas</small></div>
          <div><span><Icon name="users" size={21} /></span><strong>Find your people</strong><small>Meet builders and peers</small></div>
          <div><span><Icon name="briefcase" size={21} /></span><strong>Find opportunities</strong><small>Discover work and challenges</small></div>
          <div><span><Icon name="message" size={21} /></span><strong>Grow together</strong><small>Learn and exchange ideas</small></div>
        </section>

        <section className="vh-section vh-container" aria-labelledby="vh-latest-title">
          <div className="vh-section-heading">
            <div><p className="vh-section-kicker">WHAT’S HAPPENING</p><h2 id="vh-latest-title">Latest on VIBR</h2><p>New projects, conversations and ways to get involved.</p></div>
            <button type="button" className="vh-section-link" onClick={() => go("feed")}>View the community <Icon name="arrow" size={15} /></button>
          </div>

          <div className="vh-activity-grid">
            <section className="vh-panel" aria-labelledby="vh-projects-title">
              <div className="vh-panel-heading"><div><span className="vh-panel-label">01 / BUILD</span><h3 id="vh-projects-title">Recent projects & ideas</h3></div><button type="button" onClick={() => go("feed")}>View all <Icon name="arrow" size={14} /></button></div>
              <div className="vh-panel-content">
                {loadingPosts ? <div className="vh-loading-lines"><i /><i /><i /></div> : recentProjects.length ? recentProjects.map((post) => <ProjectRow key={post.id} post={post} onOpen={() => go("feed")} />) : (
                  <EmptyState title="The next build could be yours." copy="Be among the first to share a project or idea with the VIBR community." action="Share a project" onAction={() => go("account-signup")} />
                )}
              </div>
            </section>

            <section className="vh-panel" aria-labelledby="vh-discussions-title">
              <div className="vh-panel-heading"><div><span className="vh-panel-label">02 / EXCHANGE</span><h3 id="vh-discussions-title">Builder conversations</h3></div><button type="button" onClick={() => go("community")}>Join in <Icon name="arrow" size={14} /></button></div>
              <div className="vh-panel-content">
                {loadingPosts ? <div className="vh-loading-lines"><i /><i /><i /></div> : conversations.length ? conversations.map((post) => <DiscussionRow key={post.id} post={post} onOpen={() => go("feed")} />) : (
                  <EmptyState title="Good ideas start with a conversation." copy="Meet other builders, ask questions and share what you’re learning." action="Explore community" onAction={() => go("community")} />
                )}
              </div>
            </section>

            <section className="vh-panel vh-opportunities-card" aria-labelledby="vh-opportunities-title">
              <div className="vh-panel-heading"><div><span className="vh-panel-label">03 / NEXT MOVE</span><h3 id="vh-opportunities-title">Opportunities</h3></div><button type="button" onClick={() => go("bounties")}>Explore all <Icon name="arrow" size={14} /></button></div>
              <div className="vh-panel-content vh-panel-opportunities">
                <OpportunityPanel
                  onBounties={() => go("bounties")}
                  onHackathons={() => go("hackathons")}
                  onCollabs={() => go("collabs")}
                />
              </div>
            </section>
          </div>
          {search.trim() && (
            <div className="vh-search-feedback">
              Showing matches from the latest homepage activity for <strong>“{search.trim()}”</strong>.
              <button type="button" onClick={() => setSearch("")}>Clear search</button>
            </div>
          )}
        </section>

        <section className="vh-section vh-container vh-discovery-section" aria-labelledby="vh-discover-title">
          <div className="vh-section-heading">
            <div><p className="vh-section-kicker">FIND YOUR PLACE</p><h2 id="vh-discover-title">Explore the ecosystem</h2><p>Everything you need to build, connect and move forward.</p></div>
            <button type="button" className="vh-section-link" onClick={() => go("feed")}>Explore VIBR <Icon name="arrow" size={15} /></button>
          </div>
          <div className="vh-category-grid">
            {ECOSYSTEM.map((item) => <CategoryCard key={item.title} item={item} onOpen={() => go(item.page)} />)}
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
