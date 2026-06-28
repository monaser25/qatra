import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import "./post.css";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.blogPost" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/blog/why-brands-say-less"),
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("BlogPost");

  return (
    <>
      <header className="post-hero bg-white">
        <div className="wrap-sm">
          <div className="post-head">
            <div className="crumbs" style={{ justifyContent: "center", color: "var(--slate-2)" }}>
              <Link href="/">{t("crumbs.home")}</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <Link href="/blog">{t("crumbs.blog")}</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <span>{t("crumbs.branding")}</span>
            </div>
            <span className="cat-pill">{t("pill")}</span>
            <h1>{t("title")}</h1>
            <div className="post-author">
              <div className="av ph">
                <div className="ph-label" style={{ fontSize: ".5rem" }}>
                  avatar
                </div>
              </div>
              <div className="ai">
                <b>Sanad Studio</b>
                <span>Jun 4, 2026 · {t("readTime")}</span>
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
          <p>{t("content.p1")}</p>
          <p>{t.rich("content.p2", { it: (chunks) => <em>{chunks}</em> })}</p>

          <h2>{t("content.h2_1")}</h2>
          <p>{t("content.p3")}</p>
          <blockquote>{t("content.quote")}</blockquote>
          <p>{t.rich("content.p4", { it: (chunks) => <em>{chunks}</em> })}</p>

          <h2>{t("content.h2_2")}</h2>
          <p>{t("content.p5")}</p>
          <ul>
            <li>{t.rich("content.li1", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
            <li>{t.rich("content.li2", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
            <li>{t.rich("content.li3", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
          </ul>
          <p>{t("content.p6")}</p>

          <div className="ph" style={{ aspectRatio: "16/9" }}>
            <div className="ph-label">
              <b>Diagram / supporting image</b>16:9 · drop 1200 × 675px
            </div>
          </div>

          <h2>{t("content.h2_3")}</h2>
          <p>{t("content.p7")}</p>
          <p>{t("content.p8")}</p>

          {/* share */}
          <div className="post-share">
            <span>{t("content.share")}</span>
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
            <span className="eyebrow">{t("related.eyebrow")}</span>
            <h2>
              {t.rich("related.title", { it: (chunks) => <span className="it or">{chunks}</span> })}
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
            <h2 style={{ color: "#fff", fontSize: "clamp(1.7rem,3.4vw,2.5rem)", maxWidth: "24ch", margin: "0 auto 18px" }}>{t("contact.title")}</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "8px auto 0" }}>
              {t("contact.button")}{" "}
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
