import type { Database, Json } from "@/lib/supabase/database.types";

import { slugify } from "@/lib/content/slugify";

type ProjectsInsert = Database["public"]["Tables"]["projects"]["Insert"];
type ProjectIntakeColumnCandidate = Exclude<keyof ProjectsInsert, "state">;

const PROJECT_INTAKE_COLUMNS = [
  "title_en",
  "subtitle_en",
  "type_en",
  "industry_en",
  "role_en",
  "duration_en",
  "goal_en",
  "problem_en",
  "solution_en",
  "result_summary_en",
  "tags_en",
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
  "slug",
  "sort_order",
  "client_name",
  "project_kind",
  "year",
  "featured",
  "live_url",
  "github_url",
  "app_store_url",
  "play_store_url",
  "tech_stack",
  "og_image_url",
  "result_metrics",
  "seo_title_en",
  "seo_description_en",
  "seo_title_ar",
  "seo_description_ar",
  "theme_primary",
  "theme_secondary",
  "theme_background",
  "theme_text",
  "theme_button",
  "theme_button_text",
  "theme_nav_mode",
] as const satisfies readonly ProjectIntakeColumnCandidate[];

export type ProjectIntakeColumn = (typeof PROJECT_INTAKE_COLUMNS)[number];
export type ProjectIntakeDraft = Partial<
  Pick<ProjectsInsert, ProjectIntakeColumn>
>;
export type ProjectIntakeRecord = ProjectIntakeDraft & {
  service_ids?: string[];
  state?: "draft" | "hidden";
};

export type ProjectIntakeParseResult =
  | { ok: true; project: ProjectIntakeRecord }
  | { ok: false };

export type ProjectIntakeDraftResult =
  | {
      ok: true;
      payload: ProjectIntakeDraft & Pick<ProjectsInsert, "slug" | "title_en">;
      serviceIds: string[];
    }
  | { ok: false };

const PROJECT_INTAKE_COLUMN_SET = new Set<string>(PROJECT_INTAKE_COLUMNS);
const PROJECT_INTAKE_ARRAY_FIELDS = new Set([
  "tags_en",
  "tags_ar",
  "tech_stack",
  "service_ids",
]);
const PROJECT_INTAKE_NUMBER_FIELDS = new Set(["sort_order", "year"]);

const PROJECT_TEMPLATE = {
  project: {
    title_en: "", subtitle_en: "", type_en: "", industry_en: "", role_en: "", duration_en: "",
    goal_en: "", problem_en: "", solution_en: "", result_summary_en: "", tags_en: [],
    title_ar: "", subtitle_ar: "", type_ar: "", industry_ar: "", role_ar: "", duration_ar: "",
    goal_ar: "", problem_ar: "", solution_ar: "", result_summary_ar: "", tags_ar: [],
    slug: "", state: "draft", sort_order: 0, client_name: "", project_kind: "", year: 2026,
    featured: false, live_url: "", github_url: "", app_store_url: "", play_store_url: "",
    tech_stack: [], og_image_url: "", result_metrics: {}, seo_title_en: "",
    seo_description_en: "", seo_title_ar: "", seo_description_ar: "",
    theme_primary: "#071a2c", theme_secondary: "#ff6b2c", theme_background: "#ffffff",
    theme_text: "#071a2c", theme_button: "#ff6b2c", theme_button_text: "#ffffff",
    theme_nav_mode: "default",
    service_ids: [],
  },
};

export function buildProjectIntakePrompt(
  locale: "en" | "ar",
  serviceOptions: ReadonlyArray<{ id: string; label: string }>,
) {
  const interviewLanguage = locale === "ar" ? "Arabic" : "English";
  return `You are Qatra Creative Studio's senior case-study editor.

Interview me in ${interviewLanguage}, one concise question at a time, until you have enough verified information to document a portfolio project. Ask about the client, business context, goal, problem, Qatra's role, deliverables, process, result, dates, links, technology, and measurable outcomes.

Rules:
- Never invent client facts, results, dates, links, awards, metrics, testimonials, or technology.
- If information is unknown, use an empty string, empty array, or empty object.
- Write polished English and natural professional Arabic; do not translate brand names.
- Keep result_metrics as an object containing only verified metric label/value pairs.
- slug must be lowercase English letters, numbers, and hyphens only.
- state must stay "draft". featured must be false.
- SEO titles should be about 50–60 characters and descriptions about 140–160 characters when enough facts exist.
- Hex theme colors must preserve readable contrast.
- theme_nav_mode must be "default", "solid", or "transparent".
- service_ids may contain only IDs from this available-services list: ${JSON.stringify(serviceOptions)}

When the interview is complete, output ONLY valid JSON matching this exact shape. Do not use Markdown or comments:
${JSON.stringify(PROJECT_TEMPLATE, null, 2)}`;
}

export function parseProjectIntake(rawText: string): ProjectIntakeParseResult {
  const candidate = projectJsonCandidate(rawText);
  if (!candidate) return { ok: false };

  try {
    return normaliseProjectIntake(JSON.parse(candidate));
  } catch (parseError) {
    if (parseError instanceof SyntaxError) return { ok: false };
    throw parseError;
  }
}

export function composeProjectIntakeDraft(
  untrustedProject: unknown,
): ProjectIntakeDraftResult {
  const normalised = normaliseProjectIntake(untrustedProject);
  if (!normalised.ok) return { ok: false };

  const title = normalised.project.title_en?.trim();
  if (!title) return { ok: false };
  const slug = slugify(normalised.project.slug || title);
  if (!slug) return { ok: false };

  const payload = {
    ...intakeDraftPayload(normalised.project),
    title_en: title,
    slug,
  };
  return {
    ok: true,
    payload,
    serviceIds: uniqueStrings(normalised.project.service_ids ?? []),
  };
}

function projectJsonCandidate(rawText: string) {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  if (fenced) return fenced;

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  return firstBrace >= 0 && lastBrace >= firstBrace
    ? trimmed.slice(firstBrace, lastBrace + 1)
    : null;
}

function normaliseProjectIntake(parsed: unknown): ProjectIntakeParseResult {
  const source = projectRecord(parsed);
  if (!source) return { ok: false };

  const project: ProjectIntakeRecord = {};
  for (const [fieldName, rawValue] of Object.entries(source)) {
    const fieldValue = normaliseProjectIntakeValue(fieldName, rawValue);
    if (fieldValue !== undefined) {
      Object.assign(project, { [fieldName]: fieldValue });
    }
  }
  return { ok: true, project };
}

function projectRecord(parsed: unknown): Record<string, unknown> | null {
  if (!isRecord(parsed)) return null;
  return isRecord(parsed.project) ? parsed.project : parsed;
}

function normaliseProjectIntakeValue(fieldName: string, rawValue: unknown) {
  if (rawValue === undefined || rawValue === null) return undefined;
  if (fieldName === "state") return safeDraftState(rawValue);
  if (fieldName === "service_ids") return stringList(rawValue);
  if (!PROJECT_INTAKE_COLUMN_SET.has(fieldName)) return undefined;
  if (PROJECT_INTAKE_ARRAY_FIELDS.has(fieldName)) return stringList(rawValue);
  if (PROJECT_INTAKE_NUMBER_FIELDS.has(fieldName)) return finiteNumber(rawValue);
  if (fieldName === "featured") return rawValue === true || rawValue === "true";
  if (fieldName === "result_metrics") return jsonValue(rawValue);
  if (fieldName === "theme_nav_mode") return themeNavMode(rawValue);
  return scalarText(rawValue);
}

function intakeDraftPayload(project: ProjectIntakeRecord) {
  const payload: ProjectIntakeDraft = {};
  for (const column of PROJECT_INTAKE_COLUMNS) {
    const fieldValue = project[column];
    if (fieldValue === undefined) continue;
    Object.assign(payload, { [column]: databaseValue(column, fieldValue) });
  }
  return payload;
}

function databaseValue(column: ProjectIntakeColumn, fieldValue: unknown) {
  if (PROJECT_INTAKE_ARRAY_FIELDS.has(column)) {
    return uniqueStrings(stringList(fieldValue));
  }
  if (typeof fieldValue === "string" && column !== "result_metrics") {
    return fieldValue.trim() || null;
  }
  return fieldValue;
}

function stringList(rawValue: unknown) {
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];
  return values.map(String);
}

function uniqueStrings(values: string[]) {
  return [...new Set(values.map((entry) => entry.trim()).filter(Boolean))];
}

function finiteNumber(rawValue: unknown) {
  const parsedNumber = Number(rawValue);
  return Number.isInteger(parsedNumber) ? parsedNumber : undefined;
}

function safeDraftState(rawValue: unknown) {
  const state = String(rawValue);
  return state === "draft" || state === "hidden" ? state : undefined;
}

function themeNavMode(rawValue: unknown) {
  const mode = String(rawValue);
  return mode === "default" || mode === "solid" || mode === "transparent"
    ? mode
    : undefined;
}

function scalarText(rawValue: unknown) {
  return typeof rawValue === "string" ||
      typeof rawValue === "number" ||
      typeof rawValue === "boolean"
    ? String(rawValue)
    : undefined;
}

function jsonValue(rawValue: unknown): Json | undefined {
  if (typeof rawValue !== "string") {
    return isJsonValue(rawValue) ? rawValue : undefined;
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);
    return isJsonValue(parsedValue) ? parsedValue : undefined;
  } catch (parseError) {
    if (parseError instanceof SyntaxError) return undefined;
    throw parseError;
  }
}

function isJsonValue(rawValue: unknown): rawValue is Json {
  if (
    rawValue === null ||
    typeof rawValue === "string" ||
    typeof rawValue === "boolean"
  ) {
    return true;
  }
  if (typeof rawValue === "number") return Number.isFinite(rawValue);
  if (Array.isArray(rawValue)) return rawValue.every(isJsonValue);
  if (!isRecord(rawValue)) return false;
  return Object.values(rawValue).every(
    (nestedValue) => nestedValue === undefined || isJsonValue(nestedValue),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
