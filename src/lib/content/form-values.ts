import type { ContentEntity } from "@/lib/content/config";
import type { Json } from "@/lib/supabase/database.types";

export type ContentFormValues = Record<
  string,
  Json | boolean | null | number | string | string[] | undefined
>;

export function defaultContentValues(entity: ContentEntity): ContentFormValues {
  const shared = {
    state: "draft",
    sort_order: 0,
  };

  if (entity === "services") {
    return {
      ...shared,
      category: "other",
      is_featured: false,
    };
  }

  if (entity === "projects") {
    return {
      ...shared,
      featured: false,
      result_metrics: {},
      tags_en: [],
      tags_ar: [],
      tech_stack: [],
    };
  }

  if (entity === "collections") {
    return {
      ...shared,
      featured: false,
    };
  }

  if (entity === "packages") {
    return {
      ...shared,
      cta_url: "/contact",
      featured: false,
      features_en: [],
      features_ar: [],
    };
  }

  if (entity === "blog") {
    return {
      state: "draft",
      featured: false,
    };
  }

  return {
    ...shared,
    featured: false,
  };
}
