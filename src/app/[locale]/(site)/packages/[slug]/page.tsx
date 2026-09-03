import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedPackages } from "@/lib/public/queries";
import { redirectOldSlugOrNotFound } from "@/lib/public/slug-redirect-navigation";

import "./package.css";

type Props = Readonly<{ params: Promise<{ locale: string; slug: string }> }>;

export const revalidate = 600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const packages = await getPublishedPackages();
  return packages.map((pricingPackage) => ({ slug: pricingPackage.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const [t, packages] = await Promise.all([
    getTranslations({ locale, namespace: "Package" }),
    getPublishedPackages(),
  ]);
  const pricingPackage = packages.find((publishedPackage) => publishedPackage.slug === slug);
  if (!pricingPackage) return {};

  const name = pickLocalized(locale, pricingPackage.name_en, pricingPackage.name_ar);
  const description = pickLocalized(
    locale,
    pricingPackage.description_en,
    pricingPackage.description_ar,
  );
  return {
    title: t("metaTitle", { name }),
    description,
    alternates: buildAlternates(locale, `/packages/${pricingPackage.slug}`),
  };
}

export default async function PackagePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, pricingTranslations, packages] = await Promise.all([
    getTranslations("Package"),
    getTranslations("Pricing"),
    getPublishedPackages(),
  ]);
  const pricingPackage = packages.find((publishedPackage) => publishedPackage.slug === slug);
  if (!pricingPackage) {
    return redirectOldSlugOrNotFound("packages", locale, slug);
  }

  const name = pickLocalized(locale, pricingPackage.name_en, pricingPackage.name_ar);
  const description = pickLocalized(
    locale,
    pricingPackage.description_en,
    pricingPackage.description_ar,
  );
  const priceLabel = pickLocalized(
    locale,
    pricingPackage.price_label_en,
    pricingPackage.price_label_ar,
  );
  const period = pickLocalized(locale, pricingPackage.period_en, pricingPackage.period_ar);
  const badge = pickLocalized(locale, pricingPackage.badge_en, pricingPackage.badge_ar);
  const features = locale === "ar" && pricingPackage.features_ar.length
    ? pricingPackage.features_ar
    : pricingPackage.features_en;
  const revisionText = pricingPackage.revisions === null
    ? t("revisionsUnlimited")
    : pricingPackage.revisions === 0
      ? t("revisionsNone")
      : t("revisionsCount", { count: pricingPackage.revisions });

  return (
    <main className="package-page">
      <header className="package-hero">
        <div className="wrap">
          <div className="package-crumbs">
            <Link href="/">{t("crumbs.home")}</Link><span>/</span>
            <Link href="/pricing">{t("crumbs.pricing")}</Link><span>/</span>
            <span>{name}</span>
          </div>
          <div className="package-hero-grid">
            <div>
              <span className="eyebrow">{t("eyebrow")}</span>
              {badge ? <span className="package-badge">{badge}</span> : null}
              <h1>{name}</h1>
              <p>{description}</p>
            </div>
            <div className="package-price" aria-label={t("details")}>
              <span>{priceLabel}</span>
              {period ? <small>{period}</small> : null}
              <dl>
                {pricingPackage.delivery_days !== null ? (
                  <><dt>{t("delivery")}</dt><dd>{t("dayCount", { count: pricingPackage.delivery_days })}</dd></>
                ) : null}
                <dt>{t("revisions")}</dt><dd>{revisionText}</dd>
              </dl>
            </div>
          </div>
        </div>
      </header>

      <section className="pad package-content">
        <div className="wrap package-content-grid">
          {features.length ? (
            <section className="package-features" aria-labelledby="package-features-title">
              <h2 id="package-features-title">{t("included")}</h2>
              <ul>
                {features.map((feature, index) => (
                  <li key={`${index}:${feature}`}><CheckIcon />{feature}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {pricingPackage.linkedServices.length ? (
            <section className="package-links" aria-labelledby="package-services-title">
              <h2 id="package-services-title">{t("services")}</h2>
              <div>
                {pricingPackage.linkedServices.map((service) => (
                  <Link href={`/services#${service.slug}`} key={service.id}>
                    {pickLocalized(locale, service.title_en, service.title_ar)}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {pricingPackage.linkedProjects.length ? (
            <section className="package-links" aria-labelledby="package-projects-title">
              <h2 id="package-projects-title">{t("projects")}</h2>
              <div>
                {pricingPackage.linkedProjects.map((project) => (
                  <Link href={`/work/${project.slug}`} key={project.id}>
                    {pickLocalized(locale, project.title_en, project.title_ar)} <span aria-hidden="true">↗</span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </section>

      <section className="package-cta">
        <div className="wrap">
          <PackageCta href={pricingPackage.cta_url} label={pricingTranslations("cta")} />
        </div>
      </section>
    </main>
  );
}

function PackageCta({ href, label }: Readonly<{ href: string; label: string }>) {
  if (href.startsWith("/")) {
    return <Link className="btn btn-primary" href={href}>{label}</Link>;
  }

  return <a className="btn btn-primary" href={href} rel="noreferrer noopener" target="_blank">{label}</a>;
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}
