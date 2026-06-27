import type { Metadata } from "next";
import Link from "next/link";
import { BlogToolbar, NewsletterSignup } from "./BlogIndexClient";
import "./blog.css";

export const metadata: Metadata = {
  title: "Blog — Insights on Brand, Design & Growth | Sanad Production",
  description: "Articles on web design, app design, branding, social media, marketing and business growth from the Sanad Production studio.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogPage() {
  return (
    <>
      <header className="page-hero" data-screen-label="Blog Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">Home</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>Blog</span>
          </div>
          <span className="eyebrow">The journal</span>
          <h1>
            Insights on brand, <span className="it or">design &amp; growth</span>
          </h1>
          <p>Practical thinking from the studio — on building brands people remember.</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          {/* toolbar */}
          <BlogToolbar />

          {/* featured */}
          <article className="blog-feat reveal">
            <div className="bf-media">
              <div className="ph">
                <div className="ph-label">
                  <b>Featured article cover</b>16:11 · drop 1200 × 825px
                </div>
              </div>
            </div>
            <div className="bf-body">
              <span className="cat-pill">Branding</span>
              <h3>Why the best brands say less — and how to find your one clear idea</h3>
              <p>Most brands try to say everything and end up saying nothing. Here&apos;s the editing process we use to find the single idea a brand should own.</p>
              <div className="blog-meta">
                <span>By Sanad Studio</span>
                <span className="dotc"></span>
                <span>Jun 4, 2026</span>
                <span className="dotc"></span>
                <span>6 min read</span>
              </div>
              <Link href="/blog/why-brands-say-less" className="btn btn-primary btn-sm" style={{ marginTop: "22px" }}>
                Read Article
              </Link>
            </div>
          </article>

          {/* grid */}
          <div className="blog-grid">
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d1">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Web Design</span>
                <h4>7 signs your website is quietly costing you customers</h4>
                <p>Small UX issues add up. Here&apos;s what to audit first.</p>
                <div className="blog-meta">
                  <span>May 28, 2026</span>
                  <span className="dotc"></span>
                  <span>5 min</span>
                </div>
              </div>
            </Link>
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d2">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">App Design</span>
                <h4>Designing onboarding that users actually finish</h4>
                <p>The first 60 seconds decide everything. Make them count.</p>
                <div className="blog-meta">
                  <span>May 20, 2026</span>
                  <span className="dotc"></span>
                  <span>7 min</span>
                </div>
              </div>
            </Link>
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d3">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Social Media</span>
                <h4>A simple content system small teams can actually keep up with</h4>
                <p>Consistency beats virality. Here&apos;s a framework that lasts.</p>
                <div className="blog-meta">
                  <span>May 12, 2026</span>
                  <span className="dotc"></span>
                  <span>4 min</span>
                </div>
              </div>
            </Link>
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d1">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Case Studies</span>
                <h4>How a café doubled weekend covers with a rebrand</h4>
                <p>A behind-the-scenes look at the Miso &amp; Morning project.</p>
                <div className="blog-meta">
                  <span>May 3, 2026</span>
                  <span className="dotc"></span>
                  <span>8 min</span>
                </div>
              </div>
            </Link>
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d2">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Marketing</span>
                <h4>Positioning 101: how to sound different from your competitors</h4>
                <p>If you sound like everyone else, you&apos;ll be priced like them too.</p>
                <div className="blog-meta">
                  <span>Apr 24, 2026</span>
                  <span className="dotc"></span>
                  <span>6 min</span>
                </div>
              </div>
            </Link>
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d3">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Business Growth</span>
                <h4>When is the right time to invest in branding?</h4>
                <p>Earlier than you think — but not for the reasons you&apos;d expect.</p>
                <div className="blog-meta">
                  <span>Apr 15, 2026</span>
                  <span className="dotc"></span>
                  <span>5 min</span>
                </div>
              </div>
            </Link>
          </div>

          {/* newsletter */}
          <div style={{ marginTop: "54px" }} className="reveal">
            <div className="news">
              <div className="nz">
                <h3>Get the studio newsletter</h3>
                <p>One practical idea on brand and growth, every other week. No spam, unsubscribe anytime.</p>
              </div>
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
