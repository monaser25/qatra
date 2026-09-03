"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { createProjectIntakeDraft } from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import {
  buildProjectIntakePrompt,
  parseProjectIntake,
} from "@/lib/content/project-ai-intake";
import type { RelationOption } from "@/lib/content/queries";

import { ProjectDraftForm } from "./ProjectWizardFields";

type Props = Readonly<{
  fields: readonly ContentField[];
  locale: "en" | "ar";
  serviceOptions: RelationOption[];
}>;

export function ProjectWizardIntake({ fields, locale, serviceOptions }: Props) {
  const t = useTranslations("Admin.content.aiIntake");
  const wizardT = useTranslations("Admin.content.wizard.intake");
  const adminT = useTranslations("Admin");
  const router = useRouter();
  const [showBlankForm, setShowBlankForm] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [copyStatus, setCopyStatus] = useState<"copied" | "error" | "idle">(
    "idle",
  );
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const prompt = useMemo(
    () => buildProjectIntakePrompt(locale, serviceOptions),
    [locale, serviceOptions],
  );

  if (showBlankForm) {
    return <ProjectDraftForm fields={fields} locale={locale} />;
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyStatus("copied");
    } catch (clipboardError) {
      if (!(clipboardError instanceof DOMException)) throw clipboardError;
      setCopyStatus("error");
    }
  }

  function applyIntake() {
    const parsed = parseProjectIntake(pastedText);
    if (!parsed.ok) {
      setErrorKey("content.aiIntake.invalid");
      return;
    }

    setErrorKey(null);
    startTransition(async () => {
      const actionState = await createProjectIntakeDraft(parsed.project);
      if (actionState.projectId) {
        router.replace(
          `/admin/content/projects/${actionState.projectId}/wizard/basics`,
        );
        return;
      }
      setErrorKey(intakeActionErrorKey(actionState));
    });
  }

  return (
    <div
      className="project-wizard-intake"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <section
        aria-labelledby="project-wizard-intake-title"
        className="project-ai-intake"
      >
        <div className="project-ai-intake-heading">
          <div>
            <span className="project-ai-kicker">{wizardT("eyebrow")}</span>
            <h2 id="project-wizard-intake-title">{wizardT("title")}</h2>
            <p>{wizardT("description")}</p>
          </div>
        </div>
        <div className="project-ai-grid">
          <div className="admin-field">
            <div className="project-ai-label-row">
              <label htmlFor="project-wizard-ai-prompt">{t("promptLabel")}</label>
              <button
                className="btn btn-ghost btn-sm"
                onClick={copyPrompt}
                type="button"
              >
                {copyStatus === "copied" ? t("copied") : t("copy")}
              </button>
            </div>
            <textarea
              dir="ltr"
              id="project-wizard-ai-prompt"
              readOnly
              rows={12}
              value={prompt}
            />
          </div>
          <div className="admin-field">
            <div className="project-ai-label-row">
              <label htmlFor="project-wizard-ai-response">
                {t("responseLabel")}
              </label>
              <button
                className="btn btn-primary btn-sm"
                disabled={pending}
                onClick={applyIntake}
                type="button"
              >
                {pending ? wizardT("applying") : wizardT("apply")}
              </button>
            </div>
            <textarea
              dir="ltr"
              id="project-wizard-ai-response"
              onChange={(event) => {
                setPastedText(event.currentTarget.value);
                setErrorKey(null);
              }}
              placeholder={t("responsePlaceholder")}
              rows={12}
              value={pastedText}
            />
          </div>
        </div>
        <p
          aria-live="polite"
          className={`project-ai-status${
            errorKey || copyStatus === "error" ? " is-error" : ""
          }`}
          role={errorKey || copyStatus === "error" ? "alert" : "status"}
        >
          {errorKey
            ? adminT(errorKey)
            : copyStatus === "error"
              ? t("copyFailed")
              : t("safety")}
        </p>
      </section>
      <aside className="project-wizard-intake-skip">
        <div>
          <strong>{wizardT("blankTitle")}</strong>
          <p>{wizardT("blankDescription")}</p>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => setShowBlankForm(true)}
          type="button"
        >
          {wizardT("blankAction")}
        </button>
      </aside>
    </div>
  );
}

function intakeActionErrorKey(
  actionState: Awaited<ReturnType<typeof createProjectIntakeDraft>>,
) {
  if (actionState.messageKey) return actionState.messageKey;
  const fieldError = Object.values(actionState.fieldErrors)[0];
  return fieldError
    ? `content.errors.${fieldError}`
    : "content.errors.database";
}
