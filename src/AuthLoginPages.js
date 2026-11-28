import React, { useEffect, useState } from "react";
import "./AuthLoginPages.css";

const VIBRBrand = ({ onClick }) => (
  <button type="button" className="vl-brand" onClick={onClick} aria-label="VIBR home">
    <span className="vl-brand-word">VIBR<span>.</span></span>
    <span className="vl-brand-divider" aria-hidden="true" />
    <span className="vl-brand-tagline">The African Builders Network</span>
  </button>
);

function ProjectPreview({ post, index }) {
  const profile = post.profiles || {};
  const title = String(post.title || post.series?.title || "Untitled project");
  const creator = profile.full_name || profile.username || "VIBR builder";
  const country = profile.country || "Africa";
  const tags = Array.isArray(post.tags) ? post.tags.filter(Boolean).slice(0, 2) : [];
  const mediaUrl = post.video_asset?.thumbnail_url ||
    (post.media_type === "image" ? post.media_url : "");
  const initials = title.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
  return (
    <article className="vl-project-card" style={{ "--vl-card-index": index }}>
      <div className="vl-project-art">
        <div className="vl-project-art-fallback" aria-hidden="true">
          <span>{initials || "V"}</span><i /><b />
        </div>
        {mediaUrl && <img src={mediaUrl} alt="" loading="lazy" onError={event => { event.currentTarget.style.display = "none"; }} />}
        <span className="vl-project-index">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="vl-project-body">
        <div className="vl-project-tags">
          {(tags.length ? tags : ["VIBR project"]).map(tag => <span key={tag}>{tag}</span>)}
        </div>
        <h3 title={title}>{title}</h3>
        <div className="vl-project-meta">
          <span>{creator}</span><span className="vl-project-dot" /><span>{country}</span>
        </div>
      </div>
      <div className="vl-project-arrow" aria-hidden="true">↗</div>
    </article>
  );
}

function ProjectShowcase({ getPosts, role }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const rows = await getPosts({ limit: 24 });
        const posts = (Array.isArray(rows) ? rows : [])
          .filter(post => String(post.title || post.series?.title || "").trim())
          .slice(0, 4);
        if (active) {
          setProjects(posts);
          setUnavailable(false);
        }
      } catch (error) {
        if (active) {
          setProjects([]);
          setUnavailable(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [getPosts]);

  const sectionTitle = role === "investor" ? "Deal flow preview" : "Projects & products";
  const subtitle = role === "investor"
    ? "A first look at public ventures and products shared on VIBR."
    : "Discover the products and teams shaping your next opportunity.";

  return (
    <section className="vl-showcase" aria-labelledby={"vl-showcase-" + role}>
      <div className="vl-showcase-head">
        <div>
          <div className="vl-section-eyebrow">{sectionTitle}</div>
          <h2 id={"vl-showcase-" + role}>Ideas taking shape across Africa.</h2>
          <p>{subtitle}</p>
        </div>
        <span className="vl-live-pill"><i /> PUBLIC FEED</span>
      </div>
      <div className="vl-project-grid" aria-live="polite">
        {loading && Array.from({ length: 4 }, (_, index) => (
          <div className="vl-project-skeleton" key={index}>
            <div className="vl-skeleton-art" /><div className="vl-skeleton-copy"><i /><i /><i /></div>
          </div>
        ))}
        {!loading && projects.map((post, index) => (
          <ProjectPreview key={post.id || String(post.title) + "-" + index} post={post} index={index} />
        ))}
        {!loading && projects.length === 0 && (
          <div className="vl-project-empty">
            <span className="vl-empty-mark">V.</span>
            <strong>{unavailable ? "Project previews are unavailable right now" : "The next great idea could be yours."}</strong>
            <p>{unavailable
              ? "We couldn't load the public VIBR feed. You can still sign in to continue."
              : "Public projects and products will appear here as builders share their work on VIBR."}</p>
          </div>
        )}
      </div>
      <div className="vl-showcase-foot">
        <span>REAL PROJECTS · PUBLIC VIBR FEED</span>
        <span>BUILD <b>·</b> COLLABORATE <b>·</b> GROW</span>
      </div>
    </section>
  );
}

function LoginPage({ role, navigate, onAuth, signIn, getPosts }) {
  const isInvestor = role === "investor";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const copy = isInvestor ? {
    eyebrow: "VIBR INVESTOR NETWORK",
    headline: <>See what Africa is <span>building next.</span></>,
    subhead: "A curated view of emerging startups, products and teams across the continent.",
    access: "INVESTOR ACCESS",
    formTitle: "Welcome back.",
    formDescription: "Sign in to continue to your investor workspace.",
    emailLabel: "Work email",
    emailPlaceholder: "you@fund.com",
    joinPrompt: "New to VIBR?",
    joinLabel: "Apply for investor access",
    note: "Investor access is intended for registered investor accounts."
  } : {
    eyebrow: "THE VIBR COMPANY NETWORK",
    headline: <>Find the people <span>building what’s next.</span></>,
    subhead: "Meet emerging builders, explore live projects and connect the right people to your next opportunity.",
    access: "COMPANY ACCESS",
    formTitle: "Welcome back.",
    formDescription: "Sign in to continue to your company workspace.",
    emailLabel: "Work email",
    emailPlaceholder: "you@company.com",
    joinPrompt: "New to VIBR?",
    joinLabel: "Create a company account",
    note: "Your company workspace brings hiring, projects and collaboration into one place."
  };

  const login = async () => {
    if (loading) return;
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email address and password to continue.");
      return;
    }
    setLoading(true);
    try {
      await signIn({ email: email.trim(), password });
      if (onAuth) onAuth();
    } catch (err) {
      setError(err?.message || "We couldn't sign you in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={"vl-shell vl-" + role} data-role={role}>
      <header className="vl-header">
        <VIBRBrand onClick={() => navigate("landing")} />
        <nav className="vl-header-actions" aria-label="Public navigation">
          <button type="button" className="vl-explore" onClick={() => navigate("landing")}>Explore VIBR</button>
          <span className="vl-header-divider" />
          <span className="vl-header-question">{isInvestor ? "Need access?" : "Represent a company?"}</span>
          <button type="button" className="vl-apply" onClick={() => navigate(isInvestor ? "investor-signup" : "company-signup")}>
            {isInvestor ? "Apply as an investor" : "Create company account"} <span aria-hidden="true">↗</span>
          </button>
        </nav>
      </header>

      <div className="vl-layout">
        <section className="vl-discovery">
          <div className="vl-hero-copy">
            <div className="vl-eyebrow"><span>{copy.eyebrow}</span><i /> <b>LIVE NETWORK</b></div>
            <h1>{copy.headline}</h1>
            <p>{copy.subhead}</p>
            <div className="vl-heading-rule" />
          </div>
          <div className="vl-africa-dots" aria-hidden="true">
            <svg viewBox="0 0 240 270" role="presentation">
              <defs>
                <pattern id={"vl-dots-" + role} width="9" height="9" patternUnits="userSpaceOnUse">
                  <circle cx="2.5" cy="2.5" r="1.7" />
                </pattern>
              </defs>
              <path fill={"url(#vl-dots-" + role + ")"} d="M70 5 96 3 117 12 142 10 162 19 180 20 196 38 217 46 216 65 236 78 230 97 242 111 226 128 229 148 211 162 204 180 186 190 175 213 159 235 143 263 127 257 118 235 102 213 91 190 76 171 62 150 49 128 41 104 34 83 39 60 36 39 52 19Z" />
              <path fill={"url(#vl-dots-" + role + ")"} d="m221 168 12-9 10 10-4 17-12 8-8-12Z" />
            </svg>
          </div>
          <ProjectShowcase getPosts={getPosts} role={role} />
        </section>

        <aside className="vl-login-side">
          <div className="vl-login-card">
            <div className="vl-login-kicker"><i /> {copy.access}</div>
            <div className="vl-login-heading">
              <h2>{copy.formTitle}</h2>
              <p>{copy.formDescription}</p>
            </div>
            <form className="vl-login-form" onSubmit={event => { event.preventDefault(); login(); }}>
              {error && <div className="vl-error" role="alert">{error}</div>}
              <label className="vl-field">
                <span>{copy.emailLabel}</span>
                <div className="vl-input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
                  <input autoComplete="username" autoCapitalize="none" spellCheck="false" value={email} onChange={event => setEmail(event.target.value)} type="email" placeholder={copy.emailPlaceholder} required />
                </div>
              </label>
              <label className="vl-field">
                <span>Password</span>
                <div className="vl-input-wrap">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
                  <input autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} type={showPassword ? "text" : "password"} placeholder="Enter your password" required />
                  <button type="button" className="vl-password-toggle" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
                </div>
              </label>
              <div className="vl-forgot-row"><button type="button" onClick={() => navigate("forgot-password")}>Forgot password?</button></div>
              <button className="vl-submit" type="submit" disabled={loading}>
                {loading ? <><span className="vl-spinner" /> Signing in…</> : <>Sign in <span aria-hidden="true">→</span></>}
              </button>
            </form>
            <div className="vl-login-divider" />
            <div className="vl-join-row">
              <span>{copy.joinPrompt}</span>
              <button type="button" onClick={() => navigate(isInvestor ? "investor-signup" : "company-signup")}>{copy.joinLabel}</button>
            </div>
            <div className="vl-security-note">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 20 5v6c0 5.4-3.5 9-8 11-4.5-2-8-5.6-8-11V5l8-3Z"/><path d="m8 12 2.5 2.5L16 9"/></svg>
              <span>{copy.note}</span>
            </div>
          </div>
          <div className="vl-mobile-foot">© {new Date().getFullYear()} VIBR · THE AFRICAN BUILDERS NETWORK</div>
        </aside>
      </div>
    </main>
  );
}

export function InvestorLoginPage(props) { return <LoginPage {...props} role="investor" />; }
export function CompanyLoginPage(props) { return <LoginPage {...props} role="company" />; }
