import type { Metadata } from "next";
import Link from "next/link";
import "./about.css";

export const metadata: Metadata = {
  title: "About — Our Story | Sanad Production",
  description: "Sanad Production is a small studio with an outsized obsession for craft. Meet the team and the philosophy behind the work.",
  alternates: {
    canonical: "https://sanadproduction.com/about",
  },
};

export default function AboutPage() {
  return (
    <main>
      <header className="page-hero" data-screen-label="About Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>About</span>
          </div>
          <span className="eyebrow">Who we are</span>
          <h1>A small studio with an <span className="it or">outsized</span> obsession for craft</h1>
          <p>We&apos;re a tight-knit team of designers, strategists and storytellers who treat every project like our own.</p>
        </div>
      </header>

      {/* story */}
      <section className="pad bg-white">
        <div className="wrap about-grid">
          <div className="about-copy reveal">
            <span className="eyebrow">Our story</span>
            <h2>Built on a simple belief</h2>
            <p>Sanad Production started with one idea: great brands aren&apos;t loud, they&apos;re <em>clear</em>. We saw too many ambitious companies hidden behind forgettable design — and decided to do something about it.</p>
            <p>Today we partner with first-time founders and established names alike, blending strategy, design and storytelling into work that&apos;s as effective as it is beautiful.</p>
            <div className="about-stats">
              <div className="as"><b>12</b><span>Specialists on the team</span></div>
              <div className="as"><b>14</b><span>Countries served</span></div>
              <div className="as"><b>4.9</b><span>Average client rating</span></div>
            </div>
          </div>
          <div className="reveal d2">
            <div className="ph" style={{ aspectRatio: "4/5", borderRadius: "var(--r-lg)" }}>
              <div className="ph-label">
                <b>Studio / Team Photo</b>portrait orientation<br />drop 900 × 1125px
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* vision / philosophy / differentiators */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">What drives us</span>
            <h2>Vision, philosophy &amp; <span className="it or">what makes us different</span></h2>
          </div>
          <div className="val-grid">
            <div className="val-card reveal d1">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
                </svg>
              </div>
              <h3>Our Vision</h3>
              <p>A world where every ambitious brand — big or small — looks and feels exactly as remarkable as the work behind it.</p>
            </div>
            <div className="val-card reveal d2">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z" />
                  <path d="M9 21h6M10 17v4M14 17v4" />
                </svg>
              </div>
              <h3>Our Philosophy</h3>
              <p>Clarity over noise. Substance over trends. We design for the long game — brands that still feel right years from now.</p>
            </div>
            <div className="val-card reveal d3">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2l2.5 6.5L21 9l-5 4.5L17.5 21 12 17l-5.5 4L8 13.5 3 9l6.5-.5z" />
                </svg>
              </div>
              <h3>What Makes Us Different</h3>
              <p>Senior people on every project, strategy baked into design, and a genuine obsession with the details others skip.</p>
            </div>
          </div>
          <div style={{ marginTop: "46px" }} className="reveal">
            <h4 style={{ fontSize: ".82rem", letterSpacing: ".1em", textTransform: "uppercase", color: "var(--navy)", marginBottom: "14px", textAlign: "center" }}>Clients we love working with</h4>
            <div className="client-types" style={{ justifyContent: "center" }}>
              <span className="ct-chip"><b>·</b> Hospitality &amp; F&amp;B</span>
              <span className="ct-chip"><b>·</b> Real Estate</span>
              <span className="ct-chip"><b>·</b> SaaS &amp; Tech</span>
              <span className="ct-chip"><b>·</b> Retail &amp; E-commerce</span>
              <span className="ct-chip"><b>·</b> Professional Services</span>
              <span className="ct-chip"><b>·</b> Startups &amp; Founders</span>
            </div>
          </div>
        </div>
      </section>

      {/* team */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">The people</span>
            <h2>Meet the <span className="it or">team</span></h2>
          </div>
          <div className="team-row">
            <div className="team-card reveal d1">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>Founder Name</h4>
              <div className="role">Creative Director</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d2">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>Lead Name</h4>
              <div className="role">Head of Strategy</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d3">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>Designer Name</h4>
              <div className="role">Lead Product Designer</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
            <div className="team-card reveal d4">
              <div className="team-av ph"><div className="ph-label" style={{ fontSize: ".62rem", padding: "6px" }}>avatar</div></div>
              <h4>Manager Name</h4>
              <div className="role">Social &amp; Content Lead</div>
              <div className="team-socs">
                <a href="#">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" /></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* stats band */}
      <section className="stats pad-sm">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1"><div className="num" data-count="120" data-suffix="+">0</div><div className="lbl">Projects Delivered</div></div>
            <div className="stat reveal d2"><div className="num" data-count="60" data-suffix="+">0</div><div className="lbl">Brands Partnered</div></div>
            <div className="stat reveal d3"><div className="num" data-count="8" data-suffix="+">0</div><div className="lbl">Years of Craft</div></div>
            <div className="stat reveal d4"><div className="num" data-count="98" data-suffix="%">0</div><div className="lbl">Client Retention</div></div>
          </div>
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>Let&apos;s build something worth remembering</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "18px auto 0" }}>
              Book a Call <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
