import {
  parseProjectIntake,
  type ProjectIntakeRecord,
} from "@/lib/content/project-ai-intake";
import { PROJECT_WIZARD_STEPS } from "@/lib/content/wizard-steps";

const PROJECT_ARABIC_DRAFT_COLUMNS = PROJECT_WIZARD_STEPS.find(
  ({ id }) => id === "arabic",
)!.fields;

export type ProjectArabicDraft = Partial<
  Pick<ProjectIntakeRecord, (typeof PROJECT_ARABIC_DRAFT_COLUMNS)[number]>
>;

export function buildProjectArabicDraftPrompt(
  project: Readonly<Record<string, unknown>>,
) {
  const englishFields = Object.fromEntries(
    PROJECT_ARABIC_DRAFT_COLUMNS.map((arabicColumn) => [
      englishColumnFor(arabicColumn),
      project[englishColumnFor(arabicColumn)] ?? "",
    ]),
  );
  const arabicTemplate = Object.fromEntries(
    PROJECT_ARABIC_DRAFT_COLUMNS.map((arabicColumn) => [
      arabicColumn,
      arabicColumn === "tags_ar" ? [] : "",
    ]),
  );

  return `You are translating a Qatra Creative Studio project into natural professional Arabic.

Translate only the English project fields below. Preserve brand names, product names, URLs, verified figures, and proper nouns when appropriate. Do not invent facts or write SEO fields.

Return ONLY valid JSON in this exact shape, with no Markdown or commentary:
${JSON.stringify({ project: arabicTemplate }, null, 2)}

English project fields to translate:
${JSON.stringify(englishFields, null, 2)}`;
}

export function parseProjectArabicDraft(rawText: string) {
  const parsed = parseProjectIntake(rawText);
  if (!parsed.ok) return parsed;

  const project: ProjectArabicDraft = {};
  for (const column of PROJECT_ARABIC_DRAFT_COLUMNS) {
    const fieldValue = parsed.project[column];
    if (fieldValue !== undefined) {
      Object.assign(project, { [column]: fieldValue });
    }
  }
  return { ok: true as const, project };
}

function englishColumnFor(arabicColumn: string) {
  return arabicColumn.replace(/_ar$/, "_en");
}
