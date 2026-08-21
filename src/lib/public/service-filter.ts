import type { ServiceCategory } from "@/lib/content/config";

export const portfolioFilters = [
  "branding",
  "web",
  "mobile",
  "uiux",
  "social",
  "strategy",
  "graphic",
] as const;

export type PortfolioFilter = (typeof portfolioFilters)[number];

export function isPortfolioFilter(value: string): value is PortfolioFilter {
  return portfolioFilters.includes(value as PortfolioFilter);
}

export function serviceCategoryToPortfolioFilter(
  category: ServiceCategory | string,
): PortfolioFilter | null {
  if (isPortfolioFilter(category)) return category;
  if (["ecommerce", "landing_page", "redesign"].includes(category)) return "web";
  return null;
}
