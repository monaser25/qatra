"use client";

import { useMemo, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";

import {
  buildProjectIntakePrompt,
  parseProjectIntake,
  type ProjectIntakeRecord,
} from "@/lib/content/project-ai-intake";
import { slugify } from "@/lib/content/slugify";

type Props = Readonly<{
  formRef: RefObject<HTMLFormElement | null>;
  locale: "en" | "ar";
  onSlugImported: (slug: string) => void;
  serviceOptions: ReadonlyArray<{ id: string; label: string }>;
}>;

export function ProjectAiIntake({ formRef, locale, onSlugImported, serviceOptions }: Props) {
  const t = useTranslations("Admin.content.aiIntake");
  const [pastedText, setPastedText] = useState("");
  const [status, setStatus] = useState<"copied" | "error" | "idle" | "imported">("idle");
  const prompt = useMemo(
    () => buildProjectIntakePrompt(locale, serviceOptions),
    [locale, serviceOptions],
  );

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

    const parsed = parseProjectIntake(pastedText);
    if (!parsed.ok) {
      setStatus("error");
      return;
    }
    const importedFieldCount = fillProjectForm(
      form,
      parsed.project,
      onSlugImported,
    );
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

function fillProjectForm(
  form: HTMLFormElement,
  project: ProjectIntakeRecord,
  onSlugImported: (slug: string) => void,
) {
  let importedFieldCount = 0;
  for (const [fieldName, fieldValue] of Object.entries(project)) {
    if (fieldValue === undefined || fieldValue === null) continue;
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

function normaliseValue(name: string, value: unknown) {
  if (Array.isArray(value)) return value.join(", ");
  if (name === "result_metrics") return JSON.stringify(value, null, 2);
  if (typeof value === "boolean") return value;
  return String(value);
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
