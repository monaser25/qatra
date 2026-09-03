import type { Enums } from "@/lib/supabase/database.types";

export type SlugRedirectEntity = Enums<"redirect_entity">;

const REDIRECT_DESTINATIONS = {
  projects: { route: "work", table: "projects" },
  collections: { route: "stories", table: "project_collections" },
  blog: { route: "blog", table: "blog_posts" },
  packages: { route: "packages", table: "service_packages" },
} as const satisfies Record<
  SlugRedirectEntity,
  { route: string; table: string }
>;

export function slugRedirectTargetTable(entity: SlugRedirectEntity) {
  return REDIRECT_DESTINATIONS[entity].table;
}

export function slugRedirectDestination(
  entity: SlugRedirectEntity,
  locale: string,
  currentSlug: string,
) {
  return `/${locale}/${REDIRECT_DESTINATIONS[entity].route}/${currentSlug}`;
}
