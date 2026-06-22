import { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "../ThemeToggle";
import { CountUp } from "@/components/CountUp";
import "./haven.css";

export const metadata: Metadata = {
  title: "Haven & Hill — Case Study | Sanad Production",
  description: "How Sanad Production rebranded Haven & Hill, a boutique real-estate advisory, into a brand that feels like luxury — not a listings flyer.",
  openGraph: {
    title: "Haven & Hill — Case Study",
    images: [{ url: "assets/cases/miso-og.jpg" }],
  },
  alternates: {
    canonical: "https://sanadproduction.com/work/haven",
  },
};

export default function CaseHavenPage() {
  const themeConfig = {
    theme: "#C9A24B",
    themeD: "#a9842f",
    themeSoft: "#f2e7c9",
    themeBg: "#1c3329",
    themeInk: "#1a1505"
  };

  return (
    <>
      {/* ===== CASE HERO (themed) ===== */}
      <header className="cs-hero" data-screen-label="Case Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg>
            <Link href="/portfolio">Work</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6"/></svg>
            <span>Haven &amp; Hill</span>
          </div>
          <span className="eyebrow" style={{ color: "var(--theme)" }}>Boutique Real Estate Advisory</span>
          <h1>Haven &amp; Hill</h1>
          <p className="sub">A boutique advisory selling high-end homes that needed to feel like a luxury brand — refined, trustworthy, and unmistakably premium.</p>
          <div className="cs-tags">
            <span className="tag">Branding</span>
            <span className="tag">Marketing Strategy</span>
            <span className="tag">Social Media</span>
          </div>
          <ThemeToggle themeConfig={themeConfig} />
          <div className="cs-cover">
            <div className="ph" style={{ borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}>
              <div className="ph-label">
                <b>Haven &amp; Hill — Hero / Cover</b>
                wide brand-board or storefront photo · drop 2100 × 900px
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ===== FACTS ===== */}
      <section className="bg-off" style={{ paddingBottom: "clamp(60px,7vw,90px)" }}>
        <div className="wrap">
          <div className="cs-facts reveal">
            <div className="cs-fact"><b>Type</b><span>Branding · Strategy</span></div>
            <div className="cs-fact"><b>Industry</b><span>Real Estate</span></div>
            <div className="cs-fact"><b>Duration</b><span>8 weeks</span></div>
            <div className="cs-fact"><b>Year</b><span>2025</span></div>
            <div className="cs-fact"><b>Services</b><span>Identity, Positioning</span></div>
          </div>
        </div>
      </section>

      {/* ===== PROBLEM / OBJECTIVE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">The challenge</span>
              <h2>A premium service with a <span className="theme-or it">discount-flyer</span> look</h2>
              <p>Haven &amp; Hill had a loyal local following and a genuinely original menu — but its brand didn&apos;t reflect any of that. A generic logo, inconsistent signage and a quiet, off-brand Instagram meant new visitors walked past and online discovery stalled.</p>
              <p>Their marketing wasn’t attracting the high-intent buyers their listings deserved.</p>
            </div>
            <div>
              <span className="eyebrow">The objective</span>
              <h2>Look as premium as the portfolio</h2>
              <p>We set out to reposition Haven &amp; Hill as a boutique authority — a refined identity and a clear marketing strategy aimed squarely at high-intent buyers and sellers.</p>
              <div className="cs-pills">
                <span className="cs-pill">Signal premium</span>
                <span className="cs-pill">Attract high-intent buyers</span>
                <span className="cs-pill">Build trust</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SOLUTION + GALLERY ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="cs-block solo reveal" style={{ marginBottom: "46px" }}>
            <span className="eyebrow">The solution</span>
            <h2>A quiet-luxury identity and a buyer-first strategy</h2>
            <p className="lead-p">We built a restrained forest-and-gold identity with an elegant serif-meets-geometric system, then defined messaging pillars and a content strategy — so brochures, listings and social all feel like one considered, premium brand.</p>
          </div>
          <div className="cs-gallery reveal">
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label">
                <b>Instagram grid</b>1:1 square · drop 1080 × 1080px<br/>
                <span style={{ opacity: 0.7 }}>assets/brand-mockups/miso-morning-instagram-grid.png</span>
              </div>
            </div>
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label"><b>Brand identity board</b>1:1 square · drop 1080 × 1080px</div>
            </div>
            <div className="ph full" style={{ aspectRatio: "16/7" }}>
              <div className="ph-label">
                <b>Brand guidelines spread</b>wide · drop 1600 × 700px<br/>
                <span style={{ opacity: 0.7 }}>assets/brand-mockups/miso-morning-brand-identity.png</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ROLE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">Our role</span>
              <h2>What we <span className="theme-or it">delivered</span></h2>
              <p>An end-to-end engagement, from strategy through to the assets the team uses every day.</p>
            </div>
            <div className="cs-pills" style={{ alignContent: "flex-start" }}>
              <span className="cs-pill">Brand Strategy</span>
              <span className="cs-pill">Positioning &amp; Messaging</span>
              <span className="cs-pill">Logo &amp; Identity</span>
              <span className="cs-pill">Listing &amp; Brochure System</span>
              <span className="cs-pill">Marketing Strategy</span>
              <span className="cs-pill">Social Playbook</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESULTS ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">The outcome</span>
            <h2>Results that <span className="theme-or it">move</span> the pipeline</h2>
          </div>
          <div className="cs-result reveal">
            <div className="rc">
              <CountUp target={3} suffix="×" />
              <span>More qualified inbound enquiries</span>
            </div>
            <div className="rc">
              <CountUp target={40} suffix="%" />
              <span>Faster average time-to-offer</span>
            </div>
            <div className="rc">
              <CountUp target={2} suffix="×" />
              <span>Increase in average listing value</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIAL (themed) ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-quote reveal">
            <div className="tst-stars" style={{ justifyContent: "center", color: "var(--theme)" }}>★★★★★</div>
            <p>“Sanad rebuilt our café brand from scratch and our weekend covers doubled within two months. They just get hospitality — and they made content we&apos;re actually proud to post.”</p>
            <div className="tst-by" style={{ justifyContent: "center" }}>
              <div className="tst-av ph" style={{ borderColor: "rgba(255,255,255,.3)" }}>
                <div className="ph-label" style={{ fontSize: ".55rem" }}>avatar</div>
              </div>
              <div style={{ textAlign: "left" }}>
                <b style={{ color: "#fff" }}>Daniel K.</b>
                <span style={{ color: "rgba(255,255,255,.7)" }}>Managing Partner, Haven &amp; Hill</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RELATED ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">Keep exploring</span>
            <h2>Related <span className="it or">projects</span></h2>
          </div>
          <div className="pf-grid">
            <Link href="/work/miso" className="pf-card c-sq reveal d1">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "4/3" }}>
                  <div className="ph-label"><b>Miso &amp; Morning</b>drop cover image</div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Miso &amp; Morning</span>
                <span className="ct">All-Day Café</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">Branding</span>
                  <span className="tag">Social</span>
                </div>
                <h3>Miso &amp; Morning <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span></h3>
              </div>
            </Link>
            <Link href="/work/signal" className="pf-card c-wide reveal d2">
              <div className="pf-media">
                <div className="ph dark-ph" style={{ aspectRatio: "16/9" }}>
                  <div className="ph-label"><b>Signal Vault</b>drop dashboard image</div>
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
                </div>
                <h3>Signal Vault <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span></h3>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CTA (themed) ===== */}
      <section className="pad" style={{ background: "var(--theme-bg)" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>Have a brand that deserves to be remembered?</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "46ch", margin: "0 auto 30px" }}>Let&apos;s build the identity and the system to grow it. Book a call and tell us about your project.</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              Book a Call <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
