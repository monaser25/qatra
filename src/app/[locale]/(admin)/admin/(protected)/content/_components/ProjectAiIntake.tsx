"use client";

import { useMemo, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";

type Props = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  locale: "en" | "ar";
  onSlugImported: (slug: string) => void;
  serviceOptions: ReadonlyArray<{ id: string; label: string }>;
}>;

const ARRAY_FIELDS = new Set(["tags_en", "tags_ar", "tech_stack"]);
const JSON_FIELDS = new Set(["result_metrics"]);
const BOOLEAN_FIELDS = new Set(["featured"]);
const NUMBER_FIELDS = new Set(["sort_order", "year"]);
const PROJECT_FIELDS = new Set([
  "title_en", "subtitle_en", "type_en", "industry_en", "role_en", "duration_en",
  "goal_en", "problem_en", "solution_en", "result_summary_en", "tags_en",
  "title_ar", "subtitle_ar", "type_ar", "industry_ar", "role_ar", "duration_ar",
  "goal_ar", "problem_ar", "solution_ar", "result_summary_ar", "tags_ar",
  "slug", "state", "sort_order", "client_name", "project_kind", "year", "featured",
  "live_url", "github_url", "app_store_url", "play_store_url", "tech_stack",
  "og_image_url", "result_metrics", "seo_title_en", "seo_description_en",
  "seo_title_ar", "seo_description_ar", "theme_primary", "theme_secondary",
  "theme_background", "theme_text", "theme_button", "theme_button_text", "theme_nav_mode",
  "service_ids",
]);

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
    theme_nav_mode: "dark",
    service_ids: [],
  },
};

export function ProjectAiIntake({ formRef, locale, onSlugImported, serviceOptions }: Props) {
  const t = useTranslations("Admin.content.aiIntake");
  const [pastedText, setPastedText] = useState("");
  const [status, setStatus] = useState<"copied" | "error" | "idle" | "imported">("idle");
  const prompt = useMemo(() => buildPrompt(locale, serviceOptions), [locale, serviceOptions]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch (clipboardError) {
      if (!(clipboardError instanceof DOMException)) throw clipboardError;
      setStatus("error");
    }
  }

  function importProject() {
    const form = formRef.current;
    if (!form) return;

    const project = importedProject(pastedText);
    if (!project) {
      setStatus("error");
      return;
    }
    const importedFieldCount = fillProjectForm(form, project, onSlugImported);
    setStatus(importedFieldCount > 0 ? "imported" : "error");
  }

  return (
    <section className="project-ai-intake" aria-labelledby="project-ai-intake-title">
      <div className="project-ai-intake-heading">
        <div>
          <span className="project-ai-kicker">AI → Qatra</span>
          <h2 id="project-ai-intake-title">{t("title")}</h2>
          <p>{t("description")}</p>
        </div>
        <span className="project-ai-step">01 / 02</span>
      </div>
      <div className="project-ai-grid">
        <div className="admin-field admin-field-full">
          <div className="project-ai-label-row">
            <label htmlFor="project-ai-prompt">{t("promptLabel")}</label>
            <button className="btn btn-ghost btn-sm" onClick={copyPrompt} type="button">
              {status === "copied" ? t("copied") : t("copy")}
            </button>
          </div>
          <textarea id="project-ai-prompt" readOnly rows={12} value={prompt} dir="ltr" />
        </div>
        <div className="admin-field admin-field-full">
          <div className="project-ai-label-row">
            <label htmlFor="project-ai-response">{t("responseLabel")}</label>
            <button className="btn btn-primary btn-sm" onClick={importProject} type="button">
              {t("import")}
            </button>
          </div>
          <textarea
            id="project-ai-response"
            onChange={(event) => {
              setPastedText(event.currentTarget.value);
              setStatus("idle");
            }}
            placeholder={t("responsePlaceholder")}
            rows={12}
            value={pastedText}
            dir="ltr"
          />
        </div>
      </div>
      <p className={`project-ai-status is-${status}`} aria-live="polite">
        {status === "imported"
          ? t("imported")
          : status === "error"
            ? t("invalid")
            : t("safety")}
      </p>
    </section>
  );
}

function buildPrompt(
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
- service_ids may contain only IDs from this available-services list: ${JSON.stringify(serviceOptions)}

When the interview is complete, output ONLY valid JSON matching this exact shape. Do not use Markdown or comments:
${JSON.stringify(PROJECT_TEMPLATE, null, 2)}`;
}

function importedProject(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced ?? trimmed.slice(trimmed.indexOf("{"), trimmed.lastIndexOf("}") + 1);
  try {
    return projectRecord(JSON.parse(candidate));
  } catch (parseError) {
    if (parseError instanceof SyntaxError) return null;
    throw parseError;
  }
}

function projectRecord(parsed: unknown): Record<string, unknown> | null {
  if (!isRecord(parsed)) return null;
  if (isRecord(parsed.project)) return parsed.project;
  return parsed;
}

function fillProjectForm(
  form: HTMLFormElement,
  project: Record<string, unknown>,
  onSlugImported: (slug: string) => void,
) {
  let importedFieldCount = 0;
  for (const [fieldName, fieldValue] of Object.entries(project)) {
    if (!PROJECT_FIELDS.has(fieldName) || fieldValue === undefined || fieldValue === null) continue;
    if (fieldName === "service_ids") {
      importedFieldCount += fillServiceCheckboxes(form, fieldValue);
      continue;
    }
    const control = form.elements.namedItem(fieldName);
    if (!isFormControl(control) || isUnsafePublishState(fieldName, fieldValue)) continue;
    if (fieldName === "slug") onSlugImported(slugify(String(fieldValue)));
    setControlValue(control, normaliseValue(fieldName, fieldValue));
    importedFieldCount += 1;
  }
  return importedFieldCount;
}

function fillServiceCheckboxes(form: HTMLFormElement, fieldValue: unknown) {
  if (!Array.isArray(fieldValue)) return 0;
  const selectedIds = new Set(fieldValue.map(String));
  const checkboxes = form.querySelectorAll<HTMLInputElement>('input[name="serviceIds"]');
  for (const checkbox of checkboxes) {
    checkbox.checked = selectedIds.has(checkbox.value);
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return checkboxes.length > 0 ? 1 : 0;
}

function isFormControl(control: Element | RadioNodeList | null): control is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement;
}

function isUnsafePublishState(fieldName: string, fieldValue: unknown) {
  return fieldName === "state" && !["draft", "hidden"].includes(String(fieldValue));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normaliseValue(name: string, value: unknown) {
  if (ARRAY_FIELDS.has(name)) return Array.isArray(value) ? value.join(", ") : String(value);
  if (JSON_FIELDS.has(name)) return typeof value === "string" ? value : JSON.stringify(value, null, 2);
  if (BOOLEAN_FIELDS.has(name)) return value === true || value === "true";
  if (NUMBER_FIELDS.has(name)) return Number.isFinite(Number(value)) ? String(Number(value)) : "";
  return typeof value === "string" ? value : String(value);
}

function setControlValue(
  control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
  value: boolean | string,
) {
  if (control instanceof HTMLInputElement && control.type === "checkbox") {
    control.checked = Boolean(value);
  } else {
    control.value = String(value);
  }
  control.dispatchEvent(new Event("input", { bubbles: true }));
  control.dispatchEvent(new Event("change", { bubbles: true }));
}

function slugify(text: string) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
