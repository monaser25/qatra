import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { BlogToolbar, NewsletterSignup } from "./BlogIndexClient";
import "./blog.css";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.blog" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/blog"),
  };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Blog");

  return (
    <>
      <header className="page-hero" data-screen-label="Blog Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.blog")}</span>
          </div>
          <span className="eyebrow">{t("eyebrow")}</span>
          <h1>
            {t.rich("title", { it: (chunks) => <span className="it or">{chunks}</span> })}
          </h1>
          <p>{t("description")}</p>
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
              <span className="cat-pill">{t("featured.pill")}</span>
              <h3>{t("featured.title")}</h3>
              <p>{t("featured.description")}</p>
              <div className="blog-meta">
                <span>{t("featured.by")}Sanad Studio</span>
                <span className="dotc"></span>
                <span>Jun 4, 2026</span>
                <span className="dotc"></span>
                <span>{t("featured.readTime")}</span>
              </div>
              <Link href="/blog/why-brands-say-less" className="btn btn-primary btn-sm" style={{ marginTop: "22px" }}>
                {t("featured.readArticle")}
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
                <span className="cat-pill">{t("cards.c1.pill")}</span>
                <h4>{t("cards.c1.title")}</h4>
                <p>{t("cards.c1.description")}</p>
                <div className="blog-meta">
                  <span>May 28, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c1.readTime")}</span>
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
                <span className="cat-pill">{t("cards.c2.pill")}</span>
                <h4>{t("cards.c2.title")}</h4>
                <p>{t("cards.c2.description")}</p>
                <div className="blog-meta">
                  <span>May 20, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c2.readTime")}</span>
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
                <span className="cat-pill">{t("cards.c3.pill")}</span>
                <h4>{t("cards.c3.title")}</h4>
                <p>{t("cards.c3.description")}</p>
                <div className="blog-meta">
                  <span>May 12, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c3.readTime")}</span>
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
                <span className="cat-pill">{t("cards.c4.pill")}</span>
                <h4>{t("cards.c4.title")}</h4>
                <p>{t("cards.c4.description")}</p>
                <div className="blog-meta">
                  <span>May 3, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c4.readTime")}</span>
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
                <span className="cat-pill">{t("cards.c5.pill")}</span>
                <h4>{t("cards.c5.title")}</h4>
                <p>{t("cards.c5.description")}</p>
                <div className="blog-meta">
                  <span>Apr 24, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c5.readTime")}</span>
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
                <span className="cat-pill">{t("cards.c6.pill")}</span>
                <h4>{t("cards.c6.title")}</h4>
                <p>{t("cards.c6.description")}</p>
                <div className="blog-meta">
                  <span>Apr 15, 2026</span>
                  <span className="dotc"></span>
                  <span>{t("cards.c6.readTime")}</span>
                </div>
              </div>
            </Link>
          </div>

          {/* newsletter */}
          <div style={{ marginTop: "54px" }} className="reveal">
            <div className="news">
              <div className="nz">
                <h3>{t("newsletter.title")}</h3>
                <p>{t("newsletter.description")}</p>
              </div>
              <NewsletterSignup />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
