import { buildAlternates } from "@/i18n/metadata";
import { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import PortfolioFilterGrid from "./PortfolioFilterGrid";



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

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Portfolio");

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
          <PortfolioFilterGrid />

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
