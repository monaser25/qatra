import type { Database } from "@/lib/supabase/database.types";

export const CONTENT_ENTITIES = [
  "projects",
  "collections",
  "services",
  "packages",
  "blog",
  "testimonials",
] as const;

export type ContentEntity = (typeof CONTENT_ENTITIES)[number];
export type PublishState = Database["public"]["Enums"]["publish_state"];
export type ServiceCategory = Database["public"]["Enums"]["service_category"];

export const PUBLIC_CONTENT_CACHE_TAGS = {
  projects: "public-projects",
  collections: "public-collections",
  services: "public-services",
  packages: "public-packages",
  blog: "public-posts",
  testimonials: "public-testimonials",
} as const satisfies Record<ContentEntity, string>;

export type ContentField = Readonly<{
  name: string;
  labelKey: string;
  type:
    | "checkbox"
    | "datetime"
    | "json"
    | "lines"
    | "number"
    | "select"
    | "tags"
    | "textarea"
    | "text"
    | "url";
  required?: boolean;
  rows?: number;
  section: "english" | "arabic" | "details" | "seo" | "theme";
  options?: "states" | "serviceCategories" | "services" | "projects";
}>;

export const PUBLISH_STATES = [
  "draft",
  "published",
  "hidden",
  "archived",
] as const satisfies readonly PublishState[];

export const SERVICE_CATEGORIES = [
  "web",
  "mobile",
  "branding",
  "graphic",
  "uiux",
  "social",
  "strategy",
  "ecommerce",
  "landing_page",
  "redesign",
  "other",
] as const satisfies readonly ServiceCategory[];

const projectFields = [
  field("title_en", "english", "text", true),
  field("subtitle_en", "english", "text"),
  field("type_en", "english", "text"),
  field("industry_en", "english", "text"),
  field("role_en", "english", "text"),
  field("duration_en", "english", "text"),
  field("goal_en", "english", "textarea", false, 4),
  field("problem_en", "english", "textarea", false, 4),
  field("solution_en", "english", "textarea", false, 4),
  field("result_summary_en", "english", "textarea", false, 4),
  field("tags_en", "english", "tags"),
  field("title_ar", "arabic", "text"),
  field("subtitle_ar", "arabic", "text"),
  field("type_ar", "arabic", "text"),
  field("industry_ar", "arabic", "text"),
  field("role_ar", "arabic", "text"),
  field("duration_ar", "arabic", "text"),
  field("goal_ar", "arabic", "textarea", false, 4),
  field("problem_ar", "arabic", "textarea", false, 4),
  field("solution_ar", "arabic", "textarea", false, 4),
  field("result_summary_ar", "arabic", "textarea", false, 4),
  field("tags_ar", "arabic", "tags"),
  field("slug", "details", "text", true),
  selectField("state", "details", "states", true),
  field("sort_order", "details", "number"),
  field("published_at", "details", "datetime"),
  field("client_name", "details", "text"),
  field("project_kind", "details", "text"),
  field("year", "details", "number"),
  field("featured", "details", "checkbox"),
  field("live_url", "details", "url"),
  field("github_url", "details", "url"),
  field("app_store_url", "details", "url"),
  field("play_store_url", "details", "url"),
  field("tech_stack", "details", "tags"),
  field("og_image_url", "details", "url"),
  field("result_metrics", "details", "json", false, 5),
  field("seo_title_en", "seo", "text"),
  field("seo_description_en", "seo", "textarea", false, 3),
  field("seo_title_ar", "seo", "text"),
  field("seo_description_ar", "seo", "textarea", false, 3),
  field("theme_primary", "theme", "text"),
  field("theme_secondary", "theme", "text"),
  field("theme_background", "theme", "text"),
  field("theme_text", "theme", "text"),
  field("theme_button", "theme", "text"),
  field("theme_button_text", "theme", "text"),
  field("theme_nav_mode", "theme", "text"),
] satisfies readonly ContentField[];

const collectionFields = [
  field("title_en", "english", "text", true),
  field("eyebrow_en", "english", "text"),
  field("summary_en", "english", "textarea", true, 4),
  field("challenge_en", "english", "textarea", false, 5),
  field("approach_en", "english", "textarea", false, 5),
  field("outcome_en", "english", "textarea", false, 5),
  field("cover_alt_en", "english", "text"),
  field("title_ar", "arabic", "text"),
  field("eyebrow_ar", "arabic", "text"),
  field("summary_ar", "arabic", "textarea", false, 4),
  field("challenge_ar", "arabic", "textarea", false, 5),
  field("approach_ar", "arabic", "textarea", false, 5),
  field("outcome_ar", "arabic", "textarea", false, 5),
  field("cover_alt_ar", "arabic", "text"),
  field("slug", "details", "text", true),
  selectField("state", "details", "states", true),
  field("sort_order", "details", "number"),
  field("published_at", "details", "datetime"),
  field("client_name", "details", "text"),
  field("year", "details", "number"),
  field("featured", "details", "checkbox"),
  field("cover_url", "details", "url"),
  field("seo_title_en", "seo", "text"),
  field("seo_description_en", "seo", "textarea", false, 3),
  field("seo_title_ar", "seo", "text"),
  field("seo_description_ar", "seo", "textarea", false, 3),
] satisfies readonly ContentField[];

const serviceFields = [
  field("title_en", "english", "text", true),
  field("summary_en", "english", "textarea", true, 3),
  field("body_en", "english", "textarea", false, 5),
  field("steps_en", "english", "json", false, 5),
  field("title_ar", "arabic", "text"),
  field("summary_ar", "arabic", "textarea", false, 3),
  field("body_ar", "arabic", "textarea", false, 5),
  field("steps_ar", "arabic", "json", false, 5),
  field("slug", "details", "text", true),
  selectField("state", "details", "states", true),
  selectField("category", "details", "serviceCategories", true),
  field("sort_order", "details", "number"),
  field("is_featured", "details", "checkbox"),
  field("icon_key", "details", "text"),
  selectField("parent_id", "details", "services"),
  field("seo_title_en", "seo", "text"),
  field("seo_description_en", "seo", "textarea", false, 3),
  field("seo_title_ar", "seo", "text"),
  field("seo_description_ar", "seo", "textarea", false, 3),
] satisfies readonly ContentField[];

const packageFields = [
  field("name_en", "english", "text", true),
  field("description_en", "english", "textarea", true, 3),
  field("price_label_en", "english", "text", true),
  field("period_en", "english", "text"),
  field("features_en", "english", "lines", true, 7),
  field("badge_en", "english", "text"),
  field("name_ar", "arabic", "text"),
  field("description_ar", "arabic", "textarea", false, 3),
  field("price_label_ar", "arabic", "text"),
  field("period_ar", "arabic", "text"),
  field("features_ar", "arabic", "lines", false, 7),
  field("badge_ar", "arabic", "text"),
  field("slug", "details", "text", true),
  selectField("state", "details", "states", true),
  // Both are nullable on purpose and NULL is meaningful, not "unset":
  // blank revisions renders "Unlimited revisions" (not 0, which renders "no
  // revisions included"), and blank delivery hides the delivery row entirely,
  // which is what an ongoing monthly retainer wants. They were missing here
  // while the columns, the queries and the public cards all existed, so the
  // terms were unreachable from the admin - and a package created without
  // them silently advertised unlimited revisions. The labels spell out what
  // blank means so that default is a choice rather than an accident.
  field("delivery_days", "details", "number"),
  field("revisions", "details", "number"),
  field("sort_order", "details", "number"),
  field("featured", "details", "checkbox"),
  field("cta_url", "details", "text", true),
] satisfies readonly ContentField[];

const blogFields = [
  field("title_en", "english", "text", true),
  field("excerpt_en", "english", "textarea", true, 3),
  field("body_en", "english", "textarea", true, 8),
  field("category_en", "english", "text"),
  field("cover_alt_en", "english", "text"),
  field("title_ar", "arabic", "text"),
  field("excerpt_ar", "arabic", "textarea", false, 3),
  field("body_ar", "arabic", "textarea", false, 8),
  field("category_ar", "arabic", "text"),
  field("cover_alt_ar", "arabic", "text"),
  field("slug", "details", "text", true),
  selectField("state", "details", "states", true),
  field("published_at", "details", "datetime"),
  field("featured", "details", "checkbox"),
  field("read_time_minutes", "details", "number"),
  field("cover_url", "details", "url"),
  field("seo_title_en", "seo", "text"),
  field("seo_description_en", "seo", "textarea", false, 3),
  field("seo_title_ar", "seo", "text"),
  field("seo_description_ar", "seo", "textarea", false, 3),
] satisfies readonly ContentField[];

const testimonialFields = [
  field("quote_en", "english", "textarea", true, 5),
  field("client_title_en", "english", "text"),
  field("quote_ar", "arabic", "textarea", false, 5),
  field("client_title_ar", "arabic", "text"),
  field("client_name", "details", "text", true),
  selectField("state", "details", "states", true),
  field("sort_order", "details", "number"),
  field("company_name", "details", "text"),
  field("rating", "details", "number"),
  field("featured", "details", "checkbox"),
  field("avatar_url", "details", "url"),
  field("logo_url", "details", "url"),
  selectField("project_id", "details", "projects"),
] satisfies readonly ContentField[];

export const contentConfigs = {
  projects: {
    labelKey: "content.entities.projects",
    hubDescriptionKey: "content.hub.projects.description",
    href: "/admin/content/projects",
    table: "projects",
    titleColumn: "title_en",
    hasSlug: true,
    hasSortOrder: true,
    fields: projectFields,
  },
  collections: {
    labelKey: "content.entities.collections",
    hubDescriptionKey: "content.hub.collections.description",
    href: "/admin/content/collections",
    table: "project_collections",
    titleColumn: "title_en",
    hasSlug: true,
    hasSortOrder: true,
    fields: collectionFields,
  },
  services: {
    labelKey: "content.entities.services",
    hubDescriptionKey: "content.hub.services.description",
    href: "/admin/content/services",
    table: "services",
    titleColumn: "title_en",
    hasSlug: true,
    hasSortOrder: true,
    fields: serviceFields,
  },
  packages: {
    labelKey: "content.entities.packages",
    hubDescriptionKey: "content.hub.packages.description",
    href: "/admin/content/packages",
    table: "service_packages",
    titleColumn: "name_en",
    hasSlug: true,
    hasSortOrder: true,
    fields: packageFields,
  },
  blog: {
    labelKey: "content.entities.blog",
    hubDescriptionKey: "content.hub.blog.description",
    href: "/admin/content/blog",
    table: "blog_posts",
    titleColumn: "title_en",
    hasSlug: true,
    hasSortOrder: false,
    fields: blogFields,
  },
  testimonials: {
    labelKey: "content.entities.testimonials",
    hubDescriptionKey: "content.hub.testimonials.description",
    href: "/admin/content/testimonials",
    table: "testimonials",
    titleColumn: "client_name",
    hasSlug: false,
    hasSortOrder: true,
    fields: testimonialFields,
  },
} as const;

function field(
  name: string,
  section: ContentField["section"],
  type: ContentField["type"],
  required = false,
  rows?: number,
): ContentField {
  return {
    name,
    labelKey: `content.fields.${name}`,
    type,
    required,
    rows,
    section,
  };
}

function selectField(
  name: string,
  section: ContentField["section"],
  options: NonNullable<ContentField["options"]>,
  required = false,
): ContentField {
  return {
    name,
    labelKey: `content.fields.${name}`,
    type: "select",
    required,
    section,
    options,
  };
}
