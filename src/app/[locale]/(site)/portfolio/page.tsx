import { buildAlternates } from "@/i18n/metadata";
import { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedProjects } from "@/lib/public/queries";
import {
  isPortfolioFilter,
  serviceCategoryToPortfolioFilter,
  type PortfolioFilter,
} from "@/lib/public/service-filter";
import PortfolioFilterGrid, { type PortfolioProjectCard } from "./PortfolioFilterGrid";

export const revalidate = 600;


export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.portfolio" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/portfolio"),
  };
}

export default async function PortfolioPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ service?: string }>;
}) {
  const { locale } = await params;
  const { service = "all" } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("Portfolio");
  const publishedProjects = await getPublishedProjects();
  const projects = publishedProjects.map((project, index): PortfolioProjectCard => {
    const cats = Array.from(new Set(project.serviceCategories
      .map(serviceCategoryToPortfolioFilter)
      .filter((category): category is PortfolioFilter => category !== null)));
    const tags = project.serviceTitles
      .filter((service) => serviceCategoryToPortfolioFilter(service.category) !== null)
      .map((service) => pickLocalized(locale, service.title_en, service.title_ar))
      .filter(Boolean);
    const category =
      pickLocalized(locale, project.type_en, project.type_ar) ||
      pickLocalized(locale, project.industry_en, project.industry_ar) ||
      pickLocalized(locale, project.subtitle_en, project.subtitle_ar);

    return {
      href: `/work/${project.slug}`,
      className: portfolioCardClasses[index % portfolioCardClasses.length],
      cats,
      title: pickLocalized(locale, project.title_en, project.title_ar),
      category,
      tags,
      coverUrl: project.cover?.url ?? null,
      coverAlt: project.cover
        ? pickLocalized(locale, project.cover.alt_en, project.cover.alt_ar) || null
        : null,
    };

  });

  return (
    <>
      <header className="page-hero" data-screen-label="Portfolio Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.work")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>
            {t.rich("hero.title", { it: (c) => <span className="it or">{c}</span> })}
          </h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <PortfolioFilterGrid
            initialFilter={isPortfolioFilter(service) ? service : "all"}
            projects={projects}
          />

          <div className="pf-cta reveal">
            <Link href="/contact" className="btn btn-primary btn-arrow">
              {t("cta.text")}{" "}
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

const portfolioCardClasses = [
  "pf-card c-sq reveal d1",
  "pf-card c-wide reveal d2",
  "pf-card c-full reveal d1",
  "pf-card c-third reveal d1",
  "pf-card c-third reveal d2",
  "pf-card c-third reveal d3",
];
