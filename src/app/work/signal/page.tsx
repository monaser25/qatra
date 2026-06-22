import { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "../ThemeToggle";
import { CountUp } from "@/components/CountUp";
import "./signal.css";

export const metadata: Metadata = {
  title: "Signal Vault — Case Study | Sanad Production",
  description: "How Sanad Production rebranded Signal Vault, a cybersecurity SaaS, with a clear product UI, marketing site and brand — lifting conversions 41%.",
  openGraph: {
    title: "Signal Vault — Case Study",
    images: [{ url: "assets/cases/miso-og.jpg" }],
  },
  alternates: {
    canonical: "https://sanadproduction.com/work/signal",
  },
};

export default function CaseSignalPage() {
  const themeConfig = {
    theme: "#3FA9F5",
    themeD: "#1f8bd6",
    themeSoft: "#d6eafb",
    themeBg: "#0c1a2e",
    themeInk: "#06223b"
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
            <span>Signal Vault</span>
          </div>
          <span className="eyebrow" style={{ color: "var(--theme)" }}>Cybersecurity SaaS Platform</span>
          <h1>Signal Vault</h1>
          <p className="sub">A powerful security platform with a complex story — it needed a clear, trustworthy product experience and a brand that earned confidence at a glance.</p>
          <div className="cs-tags">
            <span className="tag">App Design</span>
            <span className="tag">Web Design</span>
            <span className="tag">Branding</span>
          </div>
          <ThemeToggle themeConfig={themeConfig} />
          <div className="cs-cover">
            <div className="ph" style={{ borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}>
              <div className="ph-label">
                <b>Signal Vault — Hero / Cover</b>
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
            <div className="cs-fact"><b>Type</b><span>App · Web · Brand</span></div>
            <div className="cs-fact"><b>Industry</b><span>Cybersecurity SaaS</span></div>
            <div className="cs-fact"><b>Duration</b><span>10 weeks</span></div>
            <div className="cs-fact"><b>Year</b><span>2026</span></div>
            <div className="cs-fact"><b>Services</b><span>UI/UX, Web, Brand</span></div>
          </div>
        </div>
      </section>

      {/* ===== PROBLEM / OBJECTIVE ===== */}
      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="cs-block reveal">
            <div>
              <span className="eyebrow">The challenge</span>
              <h2>A powerful product no one could <span className="theme-or it">understand</span></h2>
              <p>Signal Vault had a loyal local following and a genuinely original menu — but its brand didn&apos;t reflect any of that. A generic logo, inconsistent signage and a quiet, off-brand Instagram meant new visitors walked past and online discovery stalled.</p>
              <p>Trial-to-paid conversion was stalling at a critical growth stage.</p>
            </div>
            <div>
              <span className="eyebrow">The objective</span>
              <h2>Make security feel clear and trustworthy</h2>
              <p>We set out to redesign the dashboard for clarity, rebuild the marketing site around the core value, and craft a brand system that signals trust — turning trials into paying customers.</p>
              <div className="cs-pills">
                <span className="cs-pill">Clarify the UI</span>
                <span className="cs-pill">Lift conversion</span>
                <span className="cs-pill">Earn trust</span>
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
            <h2>A calm dark UI, a sharper site, and a brand built on trust</h2>
            <p className="lead-p">We designed a focused, dark dashboard with a clear information hierarchy, rebuilt the marketing site around one sharp value story, and created a confident brand system in electric blue — so the product feels as trustworthy as it is powerful.</p>
          </div>
          <div className="cs-gallery reveal">
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label">
                <b>Dashboard UI</b>1:1 square · drop 1080 × 1080px<br/>
                <span style={{ opacity: 0.7 }}>assets/brand-mockups/miso-morning-instagram-grid.png</span>
              </div>
            </div>
            <div className="ph" style={{ aspectRatio: "1/1" }}>
              <div className="ph-label"><b>App screens</b>1:1 square · drop 1080 × 1080px</div>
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
              <span className="cs-pill">Product UX/UI</span>
              <span className="cs-pill">Dashboard Design</span>
              <span className="cs-pill">Marketing Website</span>
              <span className="cs-pill">Brand Identity</span>
              <span className="cs-pill">Design System</span>
              <span className="cs-pill">Iconography</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESULTS ===== */}
      <section className="pad bg-white">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">The outcome</span>
            <h2>Results that <span className="theme-or it">convert</span></h2>
          </div>
          <div className="cs-result reveal">
            <div className="rc">
              <CountUp target={41} suffix="%" />
              <span>Increase in trial-to-paid conversion</span>
            </div>
            <div className="rc">
              <CountUp target={2} suffix="×" />
              <span>Faster task completion in-app</span>
            </div>
            <div className="rc">
              <CountUp target={60} suffix="%" />
              <span>Drop in onboarding support tickets</span>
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
                <b style={{ color: "#fff" }}>Priya N.</b>
                <span style={{ color: "rgba(255,255,255,.7)" }}>VP Product, Signal Vault</span>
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
            <Link href="/work/haven" className="pf-card c-wide reveal d2">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "16/9" }}>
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
