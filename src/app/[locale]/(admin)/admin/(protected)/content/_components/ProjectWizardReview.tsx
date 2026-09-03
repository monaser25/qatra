"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { publishProjectFromWizard } from "@/lib/content/actions";
import type { ContentActionState } from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import {
  projectPublishIssueHref,
  type ProjectPublishIssue,
} from "@/lib/content/project-publish-navigation";

import { FieldSection, type FormRecord } from "./ContentFields";
import { ProjectDraftPreview } from "./ProjectDraftPreview";
import { useProjectWizardAutosave } from "./useProjectWizardAutosave";

type Props = Readonly<{
  fields: readonly ContentField[];
  gates: readonly ProjectPublishIssue[];
  locale: "en" | "ar";
  projectId: string;
  projectSlug: string;
  values: FormRecord;
  warnings: readonly ProjectPublishIssue[];
}>;

const emptyContentState: ContentActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
};
const emptyOptions: [] = [];
const doNothing = () => undefined;

export function ProjectWizardReview({
  fields,
  gates,
  locale,
  projectId,
  projectSlug,
  values,
  warnings,
}: Props) {
  const adminT = useTranslations("Admin");
  const t = useTranslations("Admin.content.wizard");
  const {
    queueTextFieldChange,
    saveBeforeLeaving,
    status,
  } = useProjectWizardAutosave(projectId);
  const [publishing, startPublishing] = useTransition();
  const firstGate = gates[0];
  const introKey = firstGate
    ? "review.blockedIntro"
    : warnings.length
      ? "review.warningsIntro"
      : "review.cleanIntro";

  function publish() {
    if (publishing) return;
    startPublishing(async () => {
      if (!(await saveBeforeLeaving())) return;
      await publishProjectFromWizard(projectId, locale);
    });
  }

  return (
    <div className="project-review" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="project-review-header">
        <h2>{t("review.heading")}</h2>
        <p>{t(introKey)}</p>
      </header>

      <div className="project-review-body">
        <div className="project-review-checks">
          {gates.length ? (
            <IssueGroup
              issues={gates}
              kind="gate"
              label={t("review.blockingHeading")}
              projectId={projectId}
            />
          ) : null}
          {warnings.length ? (
            <IssueGroup
              issues={warnings}
              kind="warning"
              label={t("review.warningsHeading")}
              projectId={projectId}
            />
          ) : null}
          {!gates.length && !warnings.length ? (
            <p className="project-review-clear">{t("review.nothingOutstanding")}</p>
          ) : null}

          <FieldSection
            fields={fields}
            legend={t("review.seoHeading")}
            locale={locale}
            onFieldChange={queueTextFieldChange}
            onSlugChange={doNothing}
            onTitleChange={doNothing}
            projectOptions={emptyOptions}
            serviceOptions={emptyOptions}
            slug=""
            state={emptyContentState}
            t={adminT}
            values={values}
          />
        </div>

        <ProjectDraftPreview
          locale={locale}
          slug={projectSlug}
        />
      </div>

      <footer className="project-review-footer">
        <span
          aria-live="polite"
          className={`project-wizard-save-status is-${status}`}
          role={status === "unsaved" ? "alert" : "status"}
        >
          <span aria-hidden="true" className="project-wizard-save-dot" />
          {t(
            status === "unsaved"
              ? "saveStates.notSaved"
              : `saveStates.${status}`,
          )}
        </span>
        <p className="project-review-publish-hint">
          {t(firstGate ? "review.blockedHint" : "review.readyHint")}
        </p>
        <div className="project-review-actions">
          <Link
            className="btn btn-ghost"
            href={`/admin/content/projects/${projectId}/wizard/arabic`}
          >
            {t("review.back")}
          </Link>
          {firstGate ? (
            <Link
              className="btn project-review-publish"
              href={projectPublishIssueHref(projectId, firstGate)}
            >
              {t("review.publish")}
            </Link>
          ) : (
            <button
              className="btn project-review-publish"
              onClick={publish}
              type="button"
            >
              {t(publishing ? "review.publishing" : "review.publish")}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

function IssueGroup({
  issues,
  kind,
  label,
  projectId,
}: Readonly<{
  issues: readonly ProjectPublishIssue[];
  kind: "gate" | "warning";
  label: string;
  projectId: string;
}>) {
  const adminT = useTranslations("Admin");
  const t = useTranslations("Admin.content.wizard");

  return (
    <section className="project-review-group">
      <h3>{label}</h3>
      <ul className="project-review-list">
        {issues.map((issue) => (
          <li key={issue.messageKey}>
            <Link
              className={`project-review-issue is-${kind}`}
              href={projectPublishIssueHref(projectId, issue)}
            >
              <span aria-hidden="true" className="project-review-issue-mark">
                {kind === "gate" ? "!" : "i"}
              </span>
              <span className="project-review-issue-copy">
                <strong>
                  {issue.count === undefined
                    ? adminT(issue.messageKey)
                    : adminT(issue.messageKey, { count: issue.count })}
                </strong>
                <span>
                  {t("review.fixedIn", {
                    step: t(`steps.${issue.step}.name`),
                  })}
                </span>
              </span>
              <span className="project-review-issue-action">
                {t("review.goToStep")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
