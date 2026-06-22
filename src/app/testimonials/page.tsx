import Link from "next/link";
import { Metadata } from "next";
import { CountUp } from "@/components/CountUp";

export const metadata: Metadata = {
  title: "Testimonials — Client Stories | Sanad Production",
  description: "What clients say about working with Sanad Production — results, ratings and real stories.",
  alternates: {
    canonical: "https://sanadproduction.com/testimonials",
  },
};

export default function TestimonialsPage() {
  return (
    <>
      <header className="page-hero" data-screen-label="Testimonials Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Testimonials</span>
          </div>
          <span className="eyebrow">Kind words</span>
          <h1>
            Trusted by brands that <span className="it or">don&apos;t settle</span>
          </h1>
          <p>Real results from real partners. Here&apos;s what it&apos;s like to work with Sanad Production.</p>
        </div>
      </header>

      <section className="pad-sm bg-white">
        <div className="wrap">
          <p
            style={{
              textAlign: "center",
              fontSize: ".82rem",
              letterSpacing: ".12em",
              textTransform: "uppercase",
              color: "var(--slate-2)",
              marginBottom: "22px",
            }}
            className="reveal"
          >
            Brands we&apos;ve partnered with
          </p>
          <div className="logo-strip reveal">
            <div className="logo-chip">MISO &amp; MORNING</div>
            <div className="logo-chip">HAVEN &amp; HILL</div>
            <div className="logo-chip">SIGNAL VAULT</div>
            <div className="logo-chip">NORTHBEAM</div>
            <div className="logo-chip">ATLAS &amp; CO</div>
            <div className="logo-chip">VERANO</div>
          </div>
        </div>
      </section>

      <section className="stats pad-sm">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1">
              <div className="num">
                <span className="or">2×</span>
              </div>
              <div className="lbl">Weekend covers — Miso &amp; Morning</div>
            </div>
            <div className="stat reveal d2">
              <div className="num">
                <span className="or">3×</span>
              </div>
              <div className="lbl">Qualified leads — Haven &amp; Hill</div>
            </div>
            <div className="stat reveal d3">
              <CountUp target={41} suffix="%" />
              <div className="lbl">Conversion lift — Signal Vault</div>
            </div>
            <div className="stat reveal d4">
              <CountUp target={98} suffix="%" />
              <div className="lbl">Client retention rate</div>
            </div>
          </div>
        </div>
      </section>

      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">In their words</span>
            <h2>
              What our <span className="it or">clients</span> say
            </h2>
          </div>
          <div className="tst-mason reveal">
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>Sanad rebuilt our café brand from scratch and our weekend covers doubled within two months. They just get hospitality.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Maya R.</b>
                  <span>Owner</span>
                </div>
                <span className="brand">Miso &amp; Morning</span>
              </div>
            </div>
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>The strategy work alone paid for itself. Our listings now feel like a luxury brand, not a real-estate flyer — and the right buyers are finally finding us.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Daniel K.</b>
                  <span>Managing Partner</span>
                </div>
                <span className="brand">Haven &amp; Hill</span>
              </div>
            </div>
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>They translated a complex security product into a dashboard our customers actually understand. Conversions are up 41%.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Priya N.</b>
                  <span>VP Product</span>
                </div>
                <span className="brand">Signal Vault</span>
              </div>
            </div>
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>Responsive, sharp and genuinely creative. Working with Sanad feels like having an in-house studio without the overhead.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Omar S.</b>
                  <span>Founder</span>
                </div>
                <span className="brand">Northbeam</span>
              </div>
            </div>
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>Every detail was considered. Our customers noticed the new brand the day it launched — we look like the company we always wanted to be.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Lena T.</b>
                  <span>Marketing Lead</span>
                </div>
                <span className="brand">Atlas &amp; Co</span>
              </div>
            </div>
            <div className="tst-card">
              <div className="tst-stars">★★★★★</div>
              <p className="tst-quote">
                <span className="mark">“</span>Fast, collaborative and always a step ahead. They didn&apos;t just deliver designs — they delivered a clearer way to think about our brand.<span className="mark">”</span>
              </p>
              <div className="tst-by">
                <div className="tst-av ph">
                  <div className="ph-label" style={{ fontSize: ".55rem" }}>
                    avatar
                  </div>
                </div>
                <div>
                  <b>Marcus D.</b>
                  <span>CEO</span>
                </div>
                <span className="brand">Verano</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "22ch", margin: "0 auto 18px" }}>
              Become our next success story
            </h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "18px auto 0" }}>
              Book a Call{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
