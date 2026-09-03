import { pickLocalized, pickLocalizedList } from "@/lib/public/i18n-content";
import type { PublishedPackage } from "@/lib/public/queries";

export type PricingCardContent = Readonly<{
  id: string;
  slug: string;
  name: string;
  description: string;
  priceLabel: string;
  period: string;
  deliveryDays: number | null;
  revisions: number | null;
  features: string[];
  badge: string;
  featured: boolean;
  ctaUrl: string;
  projectNames: string[];
  serviceNames: string[];
}>;

export function localizedPricingPackages(
  locale: string,
  packages: PublishedPackage[],
): PricingCardContent[] {
  return packages.map((pricingPackage) => ({
    id: pricingPackage.id,
    slug: pricingPackage.slug,
    name: pickLocalized(locale, pricingPackage.name_en, pricingPackage.name_ar),
    description: pickLocalized(
      locale,
      pricingPackage.description_en,
      pricingPackage.description_ar,
    ),
    priceLabel: pickLocalized(
      locale,
      pricingPackage.price_label_en,
      pricingPackage.price_label_ar,
    ),
    period: pickLocalized(locale, pricingPackage.period_en, pricingPackage.period_ar),
    deliveryDays: pricingPackage.delivery_days,
    revisions: pricingPackage.revisions,
    features: pickLocalizedList(
      locale,
      pricingPackage.features_en,
      pricingPackage.features_ar,
    ),
    badge: pickLocalized(locale, pricingPackage.badge_en, pricingPackage.badge_ar),
    featured: pricingPackage.featured,
    ctaUrl: pricingPackage.cta_url,
    projectNames: pricingPackage.linkedProjects.map((project) =>
      pickLocalized(locale, project.title_en, project.title_ar),
    ),
    serviceNames: pricingPackage.linkedServices.map((service) =>
      pickLocalized(locale, service.title_en, service.title_ar),
    ),
  }));
}
