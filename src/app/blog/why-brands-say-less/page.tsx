import type { Metadata } from "next";
import Link from "next/link";
import "./post.css";

export const metadata: Metadata = {
  title: "Why the best brands say less — and how to find your one clear idea | Sanad Production",
  description: "Most brands try to say everything and end up saying nothing. The editing process we use to find the single idea a brand should own.",
  alternates: {
    canonical: "/blog/why-brands-say-less",
  },
};

export default function BlogPostPage() {
  return (
    <>
      <header className="post-hero bg-white">
        <div className="wrap-sm">
          <div className="post-head">
            <div className="crumbs" style={{ justifyContent: "center", color: "var(--slate-2)" }}>
              <Link href="/">Home</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <Link href="/blog">Blog</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <span>Branding</span>
            </div>
            <span className="cat-pill">Branding</span>
            <h1>Why the best brands say less — and how to find your one clear idea</h1>
            <div className="post-author">
              <div className="av ph">
                <div className="ph-label" style={{ fontSize: ".5rem" }}>
                  avatar
                </div>
              </div>
              <div className="ai">
                <b>Sanad Studio</b>
                <span>Jun 4, 2026 · 6 min read</span>
              </div>
            </div>
          </div>
          <div className="post-cover">
            <div className="ph">
              <div className="ph-label">
                <b>Article cover image</b>wide 21:9 · drop 1600 × 685px
              </div>
            </div>
          </div>
        </div>
      </header>

      <article className="pad bg-white">
        <div className="wrap-sm prose">
          <p>Most brands try to say everything about themselves at once. The result is noise — a homepage that lists ten features, a tagline that could belong to any competitor, and an audience that remembers none of it.</p>
          <p>The brands you actually remember do the opposite. They pick <em>one</em> idea and commit to it relentlessly. Here&apos;s how we help clients find theirs.</p>

          <h2>Start by writing down everything — then delete most of it</h2>
          <p>In our first workshop, we ask teams to list every value, feature and differentiator they can think of. It&apos;s not unusual to fill three whiteboards. That&apos;s the easy part. The real work is the editing.</p>
          <blockquote>If everything is important, nothing is. A brand&apos;s job is to choose.</blockquote>
          <p>We group the list into themes, then force a ranking. Not &quot;which is true?&quot; — almost all of them are true — but &quot;which is <em>uniquely</em> true, and which would the audience care about most?&quot;</p>

          <h2>Find the idea only you can own</h2>
          <p>The sweet spot sits where three circles overlap:</p>
          <ul>
            <li><strong>True to you</strong> — something you can genuinely deliver, every time.</li>
            <li><strong>Valued by them</strong> — something your audience actively cares about.</li>
            <li><strong>Unclaimed by competitors</strong> — a space no one else is convincingly occupying.</li>
          </ul>
          <p>When you find the idea that lives in all three, everything downstream gets easier. Your messaging writes itself. Your visual direction has a north star. Your team finally agrees on what &quot;on brand&quot; means.</p>

          <div className="ph" style={{ aspectRatio: "16/9" }}>
            <div className="ph-label">
              <b>Diagram / supporting image</b>16:9 · drop 1200 × 675px
            </div>
          </div>

          <h2>Make the idea impossible to miss</h2>
          <p>Once you&apos;ve chosen, repeat it everywhere — in the headline, the way you photograph your product, the words your team uses on calls. Consistency is what turns a clever line into a brand people actually remember.</p>
          <p>That&apos;s the whole game: choose one idea, then have the discipline to keep saying it long after you&apos;re bored of it. Your audience is just starting to hear it.</p>

          {/* share */}
          <div className="post-share">
            <span>Share</span>
            <a href="#" aria-label="Share on X">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.2 2H21l-6.5 7.4L22 22h-6.2l-4.8-6.3L5.5 22H2.7l7-8L2 2h6.3l4.4 5.8L18.2 2zm-1 18h1.5L7.5 3.6H5.9L17.2 20z" />
              </svg>
            </a>
            <a href="#" aria-label="Share on LinkedIn">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
              </svg>
            </a>
            <a href="#" aria-label="Copy link">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1" />
                <path d="M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1" />
              </svg>
            </a>
          </div>
        </div>
      </article>

      {/* related */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">Keep reading</span>
            <h2>
              Related <span className="it or">articles</span>
            </h2>
          </div>
          <div className="blog-grid">
            <Link href="/blog/why-brands-say-less" className="blog-card reveal d1">
              <div className="ph">
                <div className="ph-label">
                  <b>Cover</b>16:10
                </div>
              </div>
              <div className="bc-body">
                <span className="cat-pill">Marketing</span>
                <h4>Positioning 101: how to sound different from your competitors</h4>
                <div className="blog-meta">
                  <span>Apr 24, 2026</span>
                  <span className="dotc"></span>
                  <span>6 min</span>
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
                <span className="cat-pill">Web Design</span>
                <h4>7 signs your website is quietly costing you customers</h4>
                <div className="blog-meta">
                  <span>May 28, 2026</span>
                  <span className="dotc"></span>
                  <span>5 min</span>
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
                <div className="blog-meta">
                  <span>Apr 15, 2026</span>
                  <span className="dotc"></span>
                  <span>5 min</span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="contact pad-sm">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(1.7rem,3.4vw,2.5rem)", maxWidth: "24ch", margin: "0 auto 18px" }}>Want help finding your one clear idea?</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "8px auto 0" }}>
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
