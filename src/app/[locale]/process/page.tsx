import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Our Process — How We Work | Sanad Production",
  description: "From consultation to launch and support — the full Sanad Production client journey, step by step.",
  alternates: {
    canonical: "https://sanadproduction.com/process",
  },
};

export default function ProcessPage() {
  return (
    <main>
      <header className="page-hero" data-screen-label="Process Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Process</span>
          </div>
          <span className="eyebrow">How we work</span>
          <h1>A clear path from <span className="it or">idea to launch</span></h1>
          <p>No black boxes. Every engagement follows the same proven journey — so you always know what&apos;s happening and what&apos;s next.</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <div className="proc-vert">
            <div className="pv-step reveal"><div className="pv-num">01</div><div className="pv-body"><h3>Initial Consultation</h3><p>A free discovery call to understand your goals, challenges and timeline — and whether we&apos;re the right fit. No pressure, just clarity.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">02</div><div className="pv-body"><h3>Understanding Requirements</h3><p>We dig into your market, audience and competitors, then define scope, success metrics and deliverables in a clear brief.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">03</div><div className="pv-body"><h3>Strategy &amp; Planning</h3><p>We shape positioning, messaging and a roadmap that turns insight into a concrete plan — with milestones everyone agrees on.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">04</div><div className="pv-body"><h3>Design</h3><p>We craft the identity, product or content — exploring directions, then refining the chosen one down to the smallest detail.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">05</div><div className="pv-body"><h3>Development / Production</h3><p>We build and produce the final assets — websites, apps, brand systems or campaigns — engineered to perform and easy to maintain.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">06</div><div className="pv-body"><h3>Review &amp; Refinement</h3><p>You review, we refine. Structured feedback rounds keep things moving without endless revisions or scope creep.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">07</div><div className="pv-body"><h3>Launch</h3><p>We ship — coordinating the rollout so everything goes live smoothly, on time, and with momentum behind it.</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">08</div><div className="pv-body"><h3>Support &amp; Optimization</h3><p>After launch we measure, learn and optimize — helping you keep building on what&apos;s working long after go-live.</p></div></div>
          </div>
        </div>
      </section>

      {/* principles */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">How it feels to work with us</span>
            <h2>Principles we <span className="it or">never</span> break</h2>
          </div>
          <div className="val-grid">
            <div className="val-card reveal d1">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                  <path d="M12 6v6l4 2" />
                </svg>
              </div>
              <h3>On time, every time</h3>
              <p>Clear milestones and honest timelines. We&apos;d rather under-promise and over-deliver than miss a date.</p>
            </div>
            <div className="val-card reveal d2">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              </div>
              <h3>Senior people only</h3>
              <p>You work directly with the people doing the work — no handoffs to junior teams behind the scenes.</p>
            </div>
            <div className="val-card reveal d3">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </div>
              <h3>Built to perform</h3>
              <p>Beautiful is the baseline. Everything we ship is measured against real business outcomes.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>Ready to start your journey?</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "44ch", margin: "0 auto 30px" }}>Book a free consultation and let&apos;s map your project together.</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              Book a Call <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
