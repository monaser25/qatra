import type { Database, Json } from "@/lib/supabase/database.types";

type ProjectsUpdate = Database["public"]["Tables"]["projects"]["Update"];
type ProjectWizardColumnCandidate = Exclude<keyof ProjectsUpdate, "state">;

const PROJECT_WIZARD_COLUMNS = [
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
  "seo_title_en",
  "seo_description_en",
  "seo_title_ar",
  "seo_description_ar",
] as const satisfies readonly ProjectWizardColumnCandidate[];

export type ProjectWizardColumn = (typeof PROJECT_WIZARD_COLUMNS)[number];
export type ProjectWizardPatch = Partial<Record<ProjectWizardColumn, string>>;
export type ProjectWizardUpdate = Partial<
  Pick<ProjectsUpdate, ProjectWizardColumn>
>;

type ProjectWizardPatchResult =
  | {
      ok: true;
      payload: ProjectWizardUpdate;
      heldBack: ProjectWizardColumn[];
    }
  | { ok: false };

const PROJECT_WIZARD_COLUMN_SET = new Set<string>(PROJECT_WIZARD_COLUMNS);
const PROJECT_WIZARD_ARRAY_COLUMNS = new Set<ProjectWizardColumn>([
  "tags_en",
  "tags_ar",
  "tech_stack",
]);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function composeProjectWizardPatch(
  partial: unknown,
): ProjectWizardPatchResult {
  if (!partial || typeof partial !== "object" || Array.isArray(partial)) {
    return { ok: false };
  }

  const payload: ProjectWizardUpdate = {};
  const heldBack: ProjectWizardColumn[] = [];

  for (const [column, rawValue] of Object.entries(partial)) {
    if (typeof rawValue !== "string" || !isProjectWizardColumn(column)) {
      return { ok: false };
    }

    const coercedField = coerceProjectWizardValue(column, rawValue);
    if (!coercedField.ok) {
      heldBack.push(column);
      continue;
    }

    Object.assign(payload, { [column]: coercedField.patchValue });
  }

  return { ok: true, payload, heldBack };
}

function isProjectWizardColumn(column: string): column is ProjectWizardColumn {
  return PROJECT_WIZARD_COLUMN_SET.has(column);
}

function coerceProjectWizardValue(
  column: ProjectWizardColumn,
  rawValue: string,
):
  | { ok: true; patchValue: Json | number | string | string[] | null }
  | { ok: false } {
  if (rawValue.length > 12_000) return { ok: false };

  if (PROJECT_WIZARD_ARRAY_COLUMNS.has(column)) {
    return { ok: true, patchValue: splitList(rawValue) };
  }

  const normalizedValue = rawValue.trim();

  if (column === "slug") {
    return SLUG_PATTERN.test(normalizedValue)
      ? { ok: true, patchValue: normalizedValue }
      : { ok: false };
  }

  if (column === "title_en") {
    return normalizedValue
      ? { ok: true, patchValue: normalizedValue }
      : { ok: false };
  }

  if (column === "year") {
    if (!normalizedValue) return { ok: true, patchValue: null };
    const year = Number(normalizedValue);
    return Number.isInteger(year)
      ? { ok: true, patchValue: year }
      : { ok: false };
  }

  if (column === "result_metrics") {
    if (!normalizedValue) return { ok: true, patchValue: null };
    try {
      return {
        ok: true,
        patchValue: JSON.parse(normalizedValue) as Json,
      };
    } catch {
      return { ok: false };
    }
  }

  return { ok: true, patchValue: normalizedValue || null };
}

function splitList(rawValue: string) {
  return rawValue
    .split(/[\n,]+/)
    .map((listEntry) => listEntry.trim())
    .filter(Boolean);
}
