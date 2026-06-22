import Link from "next/link";
import "./home.css";
import { Testimonials } from "@/components/Testimonials";
import { ContactForm } from "@/components/ContactForm";

export default function Home() {
  return (
    <main data-page="home">
      {/* ===== HERO ===== */}
      <section className="hero" id="home" data-screen-label="Hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="hero-tag reveal">
              <span className="dot"></span> Available for new projects — 2026
            </span>
            <h1 className="reveal d1">
              We build brands<br />
              people <span className="uline or">remember</span>.
            </h1>
            <p className="lead reveal d2">
              Sanad Production is a creative studio crafting standout apps, websites, social presence and strategy for ambitious brands. Less noise, more signal.
            </p>
            <div className="hero-cta reveal d3">
              <Link href="/contact" className="btn btn-primary btn-arrow">
                Book a Call
                <span className="circ">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M7 17L17 7M17 7H8M17 7v9" />
                  </svg>
                </span>
              </Link>
              <Link href="/portfolio" className="btn btn-ghost">
                View Our Work
              </Link>
            </div>
            <div className="hero-meta reveal d4">
              <div className="m">
                <b>120+</b>
                <span>Projects shipped</span>
              </div>
              <div className="m">
                <b>98%</b>
                <span>Client retention</span>
              </div>
              <div className="m">
                <b>8 yrs</b>
                <span>In the craft</span>
              </div>
            </div>
          </div>
          <div className="hero-visual reveal d2">
            <div className="blob b1"></div>
            <div className="blob b2"></div>
            <span className="shape-dot" style={{ top: "6%", left: "18%" }}></span>
            <span className="shape-dot" style={{ bottom: "10%", right: "24%", background: "#fff" }}></span>
            <div className="hv-card hv-1">
              <span className="pi" style={{ background: "var(--navy)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" strokeWidth="2">
                  <rect x="6" y="2" width="12" height="20" rx="3" />
                  <path d="M11 18h2" />
                </svg>
              </span>{" "}
              App Design
            </div>
            <div className="hv-card hv-2">
              <span className="pi" style={{ background: "var(--orange)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#1c1205" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="14" rx="2" />
                  <path d="M2 9h20" />
                </svg>
              </span>{" "}
              Web Design
            </div>
            <div className="hv-card hv-3">
              <span className="pi" style={{ background: "var(--navy-3)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" strokeWidth="2">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </span>{" "}
              Strategy
            </div>
            <div className="hv-ring">
              <svg className="spin" viewBox="0 0 108 108">
                <defs>
                  <path
                    id="circp"
                    d="M54,54 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"
                  />
                </defs>
                <text>
                  <textPath href="#circp">SANAD • CREATIVE STUDIO • </textPath>
                </text>
              </svg>
              <span className="arr">
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MARQUEE ===== */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="marquee">
          {Array(2).fill(0).map((_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <span>
                App Design{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                Web Design{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                Social Media Management{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                Marketing Strategy{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                Branding{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                UI/UX{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== SERVICES ===== */}
      <section className="pad bg-off" data-screen-label="Services">
        <div className="wrap">
          <div className="sec-head svc-head reveal">
            <div>
              <span className="eyebrow">What we do</span>
              <h2>
                Services <span className="it or">we provide</span>
              </h2>
            </div>
            <Link href="/services" className="btn btn-ghost btn-arrow">
              All Services{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
          <div className="svc-grid">
            <Link href="/services" className="svc-card reveal d1">
              <span className="svc-num">01</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="6" y="2" width="12" height="20" rx="3" />
                  <path d="M10 18h4" />
                </svg>
              </div>
              <h3>App Design</h3>
              <p>
                Intuitive, beautiful mobile products — from first wireframe to a
                polished, ship-ready UI your users love.
              </p>
              <span className="svc-more">
                Learn more{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d2">
              <span className="svc-num">02</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M2 9h20M6 6.5h.01M9 6.5h.01" />
                </svg>
              </div>
              <h3>Web Design</h3>
              <p>
                Fast, conversion-focused websites with a premium edge. Designed
                to be remembered and built to perform.
              </p>
              <span className="svc-more">
                Learn more{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d3">
              <span className="svc-num">03</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                </svg>
              </div>
              <h3>Social Media Management</h3>
              <p>
                Always-on content, community and campaigns that grow your
                audience and keep your brand top of feed.
              </p>
              <span className="svc-more">
                Learn more{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d4">
              <span className="svc-num">04</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </div>
              <h3>Marketing Strategy</h3>
              <p>
                Positioning, messaging and growth roadmaps grounded in research —
                so every move compounds over time.
              </p>
              <span className="svc-more">
                Learn more{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="stats pad" data-screen-label="Stats">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1">
              <div className="num" data-count="120" data-suffix="+">0</div>
              <div className="lbl">Projects Delivered</div>
            </div>
            <div className="stat reveal d2">
              <div className="num" data-count="60" data-suffix="+">0</div>
              <div className="lbl">Brands Partnered</div>
            </div>
            <div className="stat reveal d3">
              <div className="num" data-count="8" data-suffix="+">0</div>
              <div className="lbl">Years of Craft</div>
            </div>
            <div className="stat reveal d4">
              <div className="num" data-count="98" data-suffix="%">0</div>
              <div className="lbl">Client Retention</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PORTFOLIO ===== */}
      <section className="pad bg-white" id="work" data-screen-label="Featured Work">
        <div className="wrap">
          <div className="sec-head svc-head reveal">
            <div>
              <span className="eyebrow">Selected work</span>
              <h2>
                Brands we&apos;ve <span className="it or">shaped</span>
              </h2>
            </div>
            <p style={{ maxWidth: "34ch", fontSize: "1rem" }}>
              A look at recent identity, product and growth work. Hover to
              preview — click to open the full case study.
            </p>
          </div>
          <div className="pf-grid">
            <Link href="/work/miso" className="pf-card c-sq reveal d1">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "1/1" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                    <b>Miso & Morning</b>
                    1:1 square brand grid<br />
                    drop 1080 × 1080px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Miso & Morning</span>
                <span className="ct">Café Branding</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">Branding</span>
                  <span className="tag">Social Media</span>
                </div>
                <h3>
                  Miso & Morning{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
            <Link href="/work/haven" className="pf-card c-wide reveal d2">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "16/10" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                    <b>Haven & Hill</b>
                    wide brand-board image<br />
                    drop 1600 × 1000px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Haven & Hill</span>
                <span className="ct">Real Estate Advisory</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">Branding</span>
                  <span className="tag">Marketing Strategy</span>
                  <span className="tag">Social Media</span>
                </div>
                <h3>
                  Haven & Hill{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
            <Link href="/work/signal" className="pf-card c-full reveal d1">
              <div className="pf-media">
                <div className="ph dark-ph" style={{ aspectRatio: "21/9" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="2" y="4" width="20" height="14" rx="2" />
                      <path d="M2 10h20M7 18h10" />
                    </svg>
                    <b>Signal Vault</b>
                    dark dashboard UI — wide<br />
                    drop 2100 × 900px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Signal Vault</span>
                <span className="ct">Cybersecurity SaaS</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">App Design</span>
                  <span className="tag">Web Design</span>
                  <span className="tag">Branding</span>
                </div>
                <h3>
                  Signal Vault{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
          </div>
          <div className="pf-cta reveal">
            <Link href="/portfolio" className="btn btn-primary btn-arrow">
              View All Projects{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PROCESS ===== */}
      <section className="pad proc bg-off" data-screen-label="Process">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">How we work</span>
            <h2>
              A clear path from <span className="it or">idea to launch</span>
            </h2>
          </div>
          <div className="proc-grid">
            <div className="proc-line">
              <span className="fill"></span>
            </div>
            <div className="proc-step reveal d1">
              <div className="proc-num">01</div>
              <h3>Discover</h3>
              <p>
                We dig into your goals, market and audience to find the real
                opportunity.
              </p>
            </div>
            <div className="proc-step reveal d2">
              <div className="proc-num">02</div>
              <h3>Strategize</h3>
              <p>
                We shape positioning and a roadmap that turns insight into
                direction.
              </p>
            </div>
            <div className="proc-step reveal d3">
              <div className="proc-num">03</div>
              <h3>Design</h3>
              <p>
                We craft the identity, product and content — refined down to the
                detail.
              </p>
            </div>
            <div className="proc-step reveal d4">
              <div className="proc-num">04</div>
              <h3>Launch</h3>
              <p>
                We ship, measure and optimize so momentum keeps building after
                go-live.
              </p>
            </div>
          </div>
          <div className="pf-cta reveal">
            <Link href="/process" className="btn btn-ghost btn-arrow">
              See Our Full Process{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="pad bg-white" data-screen-label="Testimonials">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">Kind words</span>
            <h2>
              What our <span className="it or">clients</span> say
            </h2>
          </div>
          <Testimonials />
        </div>
      </section>

      {/* ===== PRICING PREVIEW ===== */}
      <section className="pad bg-off" data-screen-label="Pricing">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">Pricing</span>
            <h2>
              Plans that scale <span className="it or">with you</span>
            </h2>
          </div>
          <div className="price-grid">
            <div className="price-card reveal d1">
              <h3>Starter</h3>
              <p className="desc">
                For founders who need a sharp brand foundation, fast.
              </p>
              <div className="price-amt">
                <span className="v">$2.4k</span>
                <span className="per">/ project</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Logo & brand mark
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Core color & type system
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  1-page website
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-ghost">
                View Plan
              </Link>
            </div>
            <div className="price-card pop reveal d2">
              <span className="price-badge">Most Popular</span>
              <h3>Growth</h3>
              <p className="desc">
                A full brand + digital presence built to convert.
              </p>
              <div className="price-amt">
                <span className="v">$6.8k</span>
                <span className="per">/ project</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Everything in Starter
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Multi-page site or app UI
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  3 months social management
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-primary">
                View Plan
              </Link>
            </div>
            <div className="price-card reveal d3">
              <h3>Scale</h3>
              <p className="desc">
                An embedded creative partner for established brands.
              </p>
              <div className="price-amt">
                <span className="v">$12k</span>
                <span className="per">/ month</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Everything in Growth
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Dedicated team
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  Always-on content engine
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-ghost">
                View Plan
              </Link>
            </div>
          </div>
          <p className="price-note reveal">
            Need something custom?{" "}
            <Link href="/contact">Request a tailored quote →</Link>
          </p>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="contact pad" data-screen-label="CTA">
        <div className="wrap contact-grid">
          <div className="contact-copy reveal">
            <span className="eyebrow">Let&apos;s talk</span>
            <h2>
              Let&apos;s work <span className="it or">together</span>
            </h2>
            <p>
              Tell us about your brand and where you want to take it. We&apos;ll get
              back within one business day to book a call.
            </p>
            <div className="contact-chips">
              <Link href="/contact" className="cc-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
                </svg>{" "}
                Book a Call
              </Link>
              <a href="https://wa.me/14155550148" className="cc-chip wa">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.1 24l1.7-6.2A11.9 11.9 0 1112 24a11.8 11.8 0 01-5.7-1.5L.1 24zM6.6 20l.4.2a9.9 9.9 0 005 1.4 9.9 9.9 0 10-9.9-9.9 9.9 9.9 0 001.5 5.2l.3.4-1 3.6 3.6-.9zm11.4-5.5c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.2-.6.8-.8 1-.3.2-.5 0a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.4.1-.6l.4-.4.3-.5a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1A4.9 4.9 0 009 12.3a11 11 0 004.2 3.7c2 .9 2 .6 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.2-.3-.2-.5-.3z" />
                </svg>{" "}
                WhatsApp
              </a>
              <a href="mailto:hello@sanadproduction.com" className="cc-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>{" "}
                Email
              </a>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
