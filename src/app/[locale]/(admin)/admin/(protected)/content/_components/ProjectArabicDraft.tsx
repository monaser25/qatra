"use client";

import { useMemo, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";

import {
  buildProjectArabicDraftPrompt,
  parseProjectArabicDraft,
  type ProjectArabicDraft,
} from "@/lib/content/project-arabic-draft";

import type { FormRecord } from "./ContentFields";

type Props = Readonly<{
  fieldsRootRef: RefObject<HTMLDivElement | null>;
  locale: "en" | "ar";
  values: FormRecord;
}>;

type DraftStatus = "applied" | "empty" | "idle" | "invalid";
type DraftChanges = Readonly<{ empty: string[]; overwrite: string[] }>;

export function ProjectArabicDraft({ fieldsRootRef, locale, values }: Props) {
  const t = useTranslations("Admin");
  const [copyStatus, setCopyStatus] = useState<"copied" | "error" | "idle">(
    "idle",
  );
  const [draft, setDraft] = useState<ProjectArabicDraft | null>(null);
  const [draftChanges, setDraftChanges] = useState<DraftChanges | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [status, setStatus] = useState<DraftStatus>("idle");
  const prompt = useMemo(() => buildProjectArabicDraftPrompt(values), [values]);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus("copied");
    } catch (clipboardError) {
      if (!(clipboardError instanceof DOMException)) throw clipboardError;
      setCopyStatus("error");
    }
  }

  function reviewDraft() {
    const parsed = parseProjectArabicDraft(pastedText);
    if (!parsed.ok) {
      setDraft(null);
      setDraftChanges(null);
      setStatus("invalid");
      return;
    }
    if (Object.keys(parsed.project).length === 0) {
      setDraft(null);
      setDraftChanges(null);
      setStatus("empty");
      return;
    }
    setDraft(parsed.project);
    setDraftChanges(arabicDraftChanges(parsed.project, fieldsRootRef.current, values));
    setStatus("idle");
  }

  function applyDraft() {
    if (!draft) return;
    applyArabicDraft(fieldsRootRef.current, draft);
    setStatus("applied");
  }

  return (
    <section
      aria-labelledby="project-arabic-draft-title"
      className="project-arabic-draft"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <div className="project-arabic-draft-heading">
        <div>
          <span className="project-arabic-draft-kicker">{t("content.arabicDraft.eyebrow")}</span>
          <h2 id="project-arabic-draft-title">{t("content.arabicDraft.title")}</h2>
          <p>{t("content.arabicDraft.description")}</p>
        </div>
      </div>
      <div className="project-arabic-draft-grid">
        <div className="admin-field">
          <div className="project-arabic-draft-label-row">
            <label htmlFor="project-arabic-draft-prompt">{t("content.arabicDraft.promptLabel")}</label>
            <button className="btn btn-ghost btn-sm" onClick={copyPrompt} type="button">
              {copyStatus === "copied" ? t("content.arabicDraft.copied") : t("content.arabicDraft.copy")}
            </button>
          </div>
          <textarea dir="ltr" id="project-arabic-draft-prompt" readOnly rows={12} value={prompt} />
        </div>
        <div className="admin-field">
          <div className="project-arabic-draft-label-row">
            <label htmlFor="project-arabic-draft-response">{t("content.arabicDraft.responseLabel")}</label>
            <button className="btn btn-sm project-arabic-draft-review" onClick={reviewDraft} type="button">
              {t("content.arabicDraft.review")}
            </button>
          </div>
          <textarea
            dir="ltr"
            id="project-arabic-draft-response"
            onChange={(event) => {
              setPastedText(event.currentTarget.value);
              setDraft(null);
              setDraftChanges(null);
              setStatus("idle");
            }}
            placeholder={t("content.arabicDraft.responsePlaceholder")}
            rows={12}
            value={pastedText}
          />
        </div>
      </div>
      {draftChanges ? (
        <div className="project-arabic-draft-preview" role="status">
          <div>
            <strong>{t("content.arabicDraft.previewTitle")}</strong>
            <p>{t("content.arabicDraft.previewDescription")}</p>
          </div>
          <ArabicDraftFieldList fields={draftChanges.empty} label="content.arabicDraft.fillFields" t={t} />
          <ArabicDraftFieldList fields={draftChanges.overwrite} label="content.arabicDraft.overwriteFields" t={t} />
          <button className="btn btn-sm project-arabic-draft-apply" onClick={applyDraft} type="button">
            {t("content.arabicDraft.apply")}
          </button>
        </div>
      ) : null}
      <p
        aria-live="polite"
        className={`project-arabic-draft-status${status === "invalid" || status === "empty" || copyStatus === "error" ? " is-error" : ""}`}
        role={status === "invalid" || status === "empty" || copyStatus === "error" ? "alert" : "status"}
      >
        {status === "applied"
          ? t("content.arabicDraft.applied")
          : status === "invalid"
            ? t("content.arabicDraft.invalid")
            : status === "empty"
              ? t("content.arabicDraft.empty")
              : copyStatus === "error"
                ? t("content.arabicDraft.copyFailed")
                : t("content.arabicDraft.safety")}
      </p>
    </section>
  );
}

function arabicDraftChanges(
  draft: ProjectArabicDraft,
  root: HTMLDivElement | null,
  values: FormRecord,
): DraftChanges {
  const empty: string[] = [];
  const overwrite: string[] = [];
  for (const fieldName of Object.keys(draft)) {
    const currentValue = formControlValue(root, fieldName) ?? values[fieldName];
    if (hasArabicText(currentValue)) overwrite.push(fieldName);
    else empty.push(fieldName);
  }
  return { empty, overwrite };
}

function ArabicDraftFieldList({
  fields,
  label,
  t,
}: Readonly<{
  fields: string[];
  label: string;
  t: ReturnType<typeof useTranslations>;
}>) {
  if (fields.length === 0) return null;
  return (
    <div className={label.endsWith("overwriteFields") ? "project-arabic-draft-overwrite" : "project-arabic-draft-fill"}>
      <strong>{t(label)}</strong>
      <ul>
        {fields.map((fieldName) => <li key={fieldName}>{t(`content.fields.${fieldName}`)}</li>)}
      </ul>
    </div>
  );
}

function applyArabicDraft(root: HTMLDivElement | null, draft: ProjectArabicDraft) {
  if (!root) return;
  for (const [fieldName, fieldValue] of Object.entries(draft)) {
    const control = namedFormControl(root, fieldName);
    if (!control) continue;
    control.value = Array.isArray(fieldValue) ? fieldValue.join(", ") : String(fieldValue);
    control.dispatchEvent(new Event("input", { bubbles: true }));
    control.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function namedFormControl(root: HTMLDivElement, fieldName: string) {
  const control = root.querySelector(`[name="${fieldName}"]`);
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement
    ? control
    : null;
}

function formControlValue(root: HTMLDivElement | null, fieldName: string) {
  if (!root) return undefined;
  return namedFormControl(root, fieldName)?.value;
}

function hasArabicText(fieldValue: unknown) {
  return Array.isArray(fieldValue)
    ? fieldValue.some((entry) => String(entry).trim())
    : typeof fieldValue === "string" && Boolean(fieldValue.trim());
}
