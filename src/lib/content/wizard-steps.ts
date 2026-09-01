import type { Database } from "@/lib/supabase/database.types";

type ProjectFieldName = keyof Database["public"]["Tables"]["projects"]["Row"];
type CollectionFieldName =
  keyof Database["public"]["Tables"]["project_collections"]["Row"];

type WizardStep<FieldName extends string> = Readonly<{
  id: string;
  fields: readonly FieldName[];
}>;

export const PROJECT_WIZARD_STEPS = [
  {
    id: "basics",
    fields: [
      "title_en",
      "slug",
      "subtitle_en",
      "client_name",
      "project_kind",
      "industry_en",
      "type_en",
      "role_en",
      "duration_en",
      "year",
      "tags_en",
    ],
  },
  {
    id: "story",
    fields: [
      "goal_en",
      "problem_en",
      "solution_en",
      "result_summary_en",
      "result_metrics",
      "tech_stack",
      "live_url",
      "github_url",
      "app_store_url",
      "play_store_url",
    ],
  },
  { id: "images", fields: [] },
  {
    id: "arabic",
    fields: [
      "title_ar",
      "subtitle_ar",
      "type_ar",
      "industry_ar",
      "role_ar",
      "duration_ar",
      "goal_ar",
      "problem_ar",
      "solution_ar",
      "result_summary_ar",
      "tags_ar",
    ],
  },
  {
    id: "review",
    fields: [
      "seo_title_en",
      "seo_description_en",
      "seo_title_ar",
      "seo_description_ar",
    ],
  },
] as const satisfies readonly WizardStep<ProjectFieldName>[];

export const COLLECTION_WIZARD_STEPS = [
  {
    id: "story",
    fields: [
      "title_en",
      "slug",
      "eyebrow_en",
      "summary_en",
      "challenge_en",
      "approach_en",
      "outcome_en",
      "client_name",
      "year",
      "cover_url",
      "cover_alt_en",
    ],
  },
  { id: "projects", fields: [] },
  {
    id: "arabic",
    fields: [
      "title_ar",
      "eyebrow_ar",
      "summary_ar",
      "challenge_ar",
      "approach_ar",
      "outcome_ar",
      "cover_alt_ar",
    ],
  },
  {
    id: "review",
    fields: [
      "seo_title_en",
      "seo_description_en",
      "seo_title_ar",
      "seo_description_ar",
    ],
  },
] as const satisfies readonly WizardStep<CollectionFieldName>[];

export type ProjectWizardStepId = (typeof PROJECT_WIZARD_STEPS)[number]["id"];
export type CollectionWizardStepId =
  (typeof COLLECTION_WIZARD_STEPS)[number]["id"];
export type WizardStepId = ProjectWizardStepId | CollectionWizardStepId;
