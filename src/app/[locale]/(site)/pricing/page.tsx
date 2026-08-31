import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { FaqAccordion } from "@/components/FaqAccordion";
import { PricingCards, PricingMatrix } from "@/components/PricingCards";
import type { PricingCompareLabels, PricingMetaPresenter } from "@/components/PricingCards";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { localizedPricingPackages } from "@/lib/public/pricing";
import { getPublishedPackages } from "@/lib/public/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.pricing" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/pricing"),
  };
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, publishedPackages] = await Promise.all([
    getTranslations("Pricing"),
    getPublishedPackages(),
  ]);
  const pricingPackages = localizedPricingPackages(locale, publishedPackages);
  const faqItems = ["q1", "q2", "q3"].map((item) => ({
    q: t(`faq.items.${item}.q`),
    a: t(`faq.items.${item}.a`),
  }));

  const pricingMeta: PricingMetaPresenter = {
    deliveryLabel: t("delivery"),
    unlimitedRevisions: t("revisionsUnlimited"),
    noRevisions: t("revisionsNone"),
    formatDelivery: (days) => t("dayCount", { count: days }),
    formatRevisions: (count) => t("revisionsCount", { count }),
  };
  const compareLabels: PricingCompareLabels = {
    title: t("compare.title"),
    caption: t("compare.caption"),
    columnFeatures: t("compare.columnFeatures"),
    included: t("compare.included"),
    notIncluded: t("compare.notIncluded"),
  };

  return (
    <>
      <header className="page-hero" data-screen-label="Pricing Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>{t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <InlineContentTools entity="packages" />
          {pricingPackages.length > 0 ? (
            <>
              <PricingCards
                ctaLabel={t("cta")}
                detailLabel={t("viewPackage")}
                featureLimit={null}
                meta={pricingMeta}
                packages={pricingPackages}
                scopeLabel={t("scopeLabel")}
              />
              <PricingMatrix labels={compareLabels} packages={pricingPackages} />
            </>
          ) : (
            <div className="content-empty">
              <p>{t("empty")}</p>
              <Link className="btn btn-primary" href="/contact">{t("cta")}</Link>
            </div>
          )}
          <p className="price-note reveal">
            {t.rich("plans.note", { link: (chunks) => <Link href="/contact">{chunks}</Link> })}
          </p>
        </div>
      </section>

      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("faq.eyebrow")}</span>
            <h2>{t.rich("faq.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <FaqAccordion items={faqItems} />
          <p className="price-note reveal">
            {t.rich("faq.note", { link: (chunks) => <Link href="/faq">{chunks}</Link> })}
          </p>
        </div>
      </section>
    </>
  );
}
