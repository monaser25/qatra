import { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "../ThemeToggle";
import { CountUp } from "@/components/CountUp";
import "./miso.css";

export const metadata: Metadata = {
  title: "Miso & Morning — Case Study | Sanad Production",
  description: "How Sanad Production rebranded Miso & Morning, an all-day brunch café, and doubled weekend covers through identity and social.",
  openGraph: {
    title: "Miso & Morning — Case Study",
    images: [{ url: "assets/cases/miso-og.jpg" }],
  },
  alternates: {
    canonical: "https://sanadproduction.com/work/miso",
  },
};

export default function CaseMisoPage() {
  const themeConfig = {
    theme: "#E0902F",
    themeD: "#c2761b",
    themeSoft: "#fbe9cf",
    themeBg: "#36251a",
    themeInk: "#2a1c0c"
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
            <span>Miso &amp; Morning</span>
          </div>
          <span className="eyebrow" style={{ color: "var(--theme)" }}>All-Day Brunch · Street-Food Café</span>
          <h1>Miso &amp; Morning</h1>
          <p className="sub">A warm, all-day brunch and street-food café that needed an identity as inviting as its menu — and a social presence to match.</p>
          <div className="cs-tags">
            <span className="tag">Branding</span>
            <span className="tag">Social Media Management</span>
            <span className="tag">Art Direction</span>
          </div>
          <ThemeToggle themeConfig={themeConfig} />
          <div className="cs-cover">
            <div className="ph" style={{ borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}>
              <div className="ph-label">
                <b>Miso &amp; Morning — Hero / Cover</b>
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
            <div className="cs-fact"><b>Type</b><span>Branding · Social</span></div>
            <div className="cs-fact"><b>Industry</b><span>Hospitality / F&amp;B</span></div>
            <div className="cs-fact"><b>Duration</b><span>6 weeks</span></div>
            <div className="cs-fact"><b>Year</b><span>2025</span></div>
            <div className="cs-fact"><b>Services</b><span>Identity, Content</span></div>
          </div>
        </div>
      </section>

      {/* ===== PROBLEM / OBJECTIVE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">The challenge</span>
              <h2>A beloved café that <span className="theme-or it">looked</span> like everyone else</h2>
              <p>Miso &amp; Morning had a loyal local following and a genuinely original menu — but its brand didn&apos;t reflect any of that. A generic logo, inconsistent signage and a quiet, off-brand Instagram meant new visitors walked past and online discovery stalled.</p>
              <p>Weekend covers had plateaued, and the team had no system to create content that felt like them.</p>
            </div>
            <div>
              <span className="eyebrow">The objective</span>
              <h2>Make the brand as memorable as the food</h2>
              <p>We set out to build a warm, distinctive identity and a repeatable social system the in-house team could run — turning walk-by curiosity and feed-scrolling into booked tables.</p>
              <div className="cs-pills">
                <span className="cs-pill">Stand out on the street</span>
                <span className="cs-pill">Grow weekend covers</span>
                <span className="cs-pill">Own the feed</span>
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
            <h2>A sunrise palette, a confident wordmark, and a feed with rhythm</h2>
            <p className="lead-p">We grounded the identity in a warm &quot;first light&quot; palette and a friendly geometric wordmark, then built a flexible toolkit — menu templates, signage, packaging and a 12-post content framework — so every touchpoint feels unmistakably Miso &amp; Morning.</p>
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
              <span className="cs-pill">Logo &amp; Wordmark</span>
              <span className="cs-pill">Color &amp; Type System</span>
              <span className="cs-pill">Menu &amp; Signage</span>
              <span className="cs-pill">Packaging</span>
              <span className="cs-pill">Content Framework</span>
              <span className="cs-pill">3 Months Social Management</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESULTS ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">The outcome</span>
            <h2>Results that <span className="theme-or it">show up</span> on the floor</h2>
          </div>
          <div className="cs-result reveal">
            <div className="rc">
              <CountUp target={2} suffix="×" />
              <span>Weekend covers, within 2 months</span>
            </div>
            <div className="rc">
              <CountUp target={180} suffix="%" />
              <span>Growth in Instagram reach</span>
            </div>
            <div className="rc">
              <CountUp target={4} suffix=".9★" />
              <span>Average review rating post-launch</span>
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
                <b style={{ color: "#fff" }}>Maya R.</b>
                <span style={{ color: "rgba(255,255,255,.7)" }}>Owner, Miso &amp; Morning</span>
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
            <Link href="/work/haven" className="pf-card c-sq reveal d1">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "4/3" }}>
                  <div className="ph-label"><b>Haven &amp; Hill</b>drop cover image</div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">Haven &amp; Hill</span>
                <span className="ct">Real Estate Advisory</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">Branding</span>
                  <span className="tag">Strategy</span>
                </div>
                <h3>Haven &amp; Hill <span className="arr"><svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9"/></svg></span></h3>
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
