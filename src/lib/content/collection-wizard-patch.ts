import type { Database } from "@/lib/supabase/database.types";

type CollectionsUpdate =
  Database["public"]["Tables"]["project_collections"]["Update"];
type CollectionWizardColumnCandidate = Exclude<
  keyof CollectionsUpdate,
  "state"
>;

const COLLECTION_WIZARD_COLUMNS = [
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
  "title_ar",
  "eyebrow_ar",
  "summary_ar",
  "challenge_ar",
  "approach_ar",
  "outcome_ar",
  "cover_alt_ar",
  "seo_title_en",
  "seo_description_en",
  "seo_title_ar",
  "seo_description_ar",
] as const satisfies readonly CollectionWizardColumnCandidate[];

export type CollectionWizardColumn =
  (typeof COLLECTION_WIZARD_COLUMNS)[number];
export type CollectionWizardPatch = Partial<
  Record<CollectionWizardColumn, string>
>;
export type CollectionWizardUpdate = Partial<
  Pick<CollectionsUpdate, CollectionWizardColumn>
>;

type CollectionWizardPatchResult =
  | {
      ok: true;
      payload: CollectionWizardUpdate;
      heldBack: CollectionWizardColumn[];
    }
  | { ok: false };

const COLLECTION_WIZARD_COLUMN_SET = new Set<string>(
  COLLECTION_WIZARD_COLUMNS,
);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function composeCollectionWizardPatch(
  partial: unknown,
): CollectionWizardPatchResult {
  if (!partial || typeof partial !== "object" || Array.isArray(partial)) {
    return { ok: false };
  }

  const payload: CollectionWizardUpdate = {};
  const heldBack: CollectionWizardColumn[] = [];

  for (const [column, rawValue] of Object.entries(partial)) {
    if (typeof rawValue !== "string" || !isCollectionWizardColumn(column)) {
      return { ok: false };
    }

    const coercedField = coerceCollectionWizardValue(column, rawValue);
    if (!coercedField.ok) {
      heldBack.push(column);
      continue;
    }
    Object.assign(payload, { [column]: coercedField.patchValue });
  }

  return { ok: true, payload, heldBack };
}

function isCollectionWizardColumn(
  column: string,
): column is CollectionWizardColumn {
  return COLLECTION_WIZARD_COLUMN_SET.has(column);
}

function coerceCollectionWizardValue(
  column: CollectionWizardColumn,
  rawValue: string,
):
  | { ok: true; patchValue: number | string | null }
  | { ok: false } {
  if (rawValue.length > 12_000) return { ok: false };

  const normalizedValue = rawValue.trim();
  if (column === "slug") {
    return SLUG_PATTERN.test(normalizedValue)
      ? { ok: true, patchValue: normalizedValue }
      : { ok: false };
  }
  if (column === "title_en" || column === "summary_en") {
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
  if (column === "cover_url" && normalizedValue) {
    return normalizedValue.startsWith("https://")
      ? { ok: true, patchValue: normalizedValue }
      : { ok: false };
  }
  return { ok: true, patchValue: normalizedValue || null };
}
