import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedCollections } from "@/lib/public/queries";

export const revalidate = 600;

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Stories.index" });
  return {
    title: t("metaTitle"),
    description: t("description"),
    alternates: buildAlternates(locale, "/stories"),
  };
}

export default async function StoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, collections] = await Promise.all([
    getTranslations("Stories.index"),
    getPublishedCollections(),
  ]);

  return (
    <>
      <header className="page-hero" data-screen-label="Stories Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbHome")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumb")}</span>
          </div>
          <span className="eyebrow">{t("eyebrow")}</span>
          <h1>{t.rich("title", { it: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("description")}</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          {collections.length ? (
            <div className="pf-grid">
              {collections.map((collection, index) => {
                const title = pickLocalized(locale, collection.title_en, collection.title_ar);
                const summary = pickLocalized(locale, collection.summary_en, collection.summary_ar);
                const alt = pickLocalized(locale, collection.cover_alt_en, collection.cover_alt_ar) || title;
                const scope = collection.linkedProjects.length
                  ? t("projectCount", { count: collection.linkedProjects.length })
                  : "";

                return (
                  <Link
                    className={`pf-card reveal d${(index % 3) + 1}`}
                    href={`/stories/${collection.slug}`}
                    key={collection.id}
                  >
                    <div className="pf-media">
                      {collection.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element -- Collection covers are managed CMS media.
                        <img
                          alt={alt}
                          loading="lazy"
                          src={collection.cover_url}
                          style={{ width: "100%", height: "100%", objectFit: "cover", aspectRatio: "4/3", display: "block" }}
                        />
                      ) : (
                        <div className="ph" style={{ aspectRatio: "4/3" }}>
                          <div className="ph-label"><b>{title}</b></div>
                        </div>
                      )}
                    </div>
                    <div className="pf-rest">
                      <span className="pt">{title}</span>
                      <span className="ct">{collection.client_name ?? scope}</span>
                    </div>
                    <div className="pf-overlay">
                      {scope ? (
                        <div className="tags"><span className="tag">{scope}</span></div>
                      ) : null}
                      <h3>
                        {title}
                        <span className="arr">
                          <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="M7 17L17 7M17 7H8M17 7v9" />
                          </svg>
                        </span>
                      </h3>
                      {summary ? <p className="pf-summary">{summary}</p> : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="content-empty">
              <p>{t("empty")}</p>
              <Link className="btn btn-primary" href="/portfolio">{t("emptyCta")}</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
