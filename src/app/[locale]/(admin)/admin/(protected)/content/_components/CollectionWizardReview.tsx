"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  publishCollectionFromWizard,
  type ContentActionState,
} from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import {
  collectionPublishIssueHref,
  type CollectionPublishIssue,
} from "@/lib/content/project-publish-navigation";

import { FieldSection, type FormRecord } from "./ContentFields";
import { ProjectDraftPreview } from "./ProjectDraftPreview";
import { useCollectionWizardAutosave } from "./useCollectionWizardAutosave";

type Props = Readonly<{
  collectionId: string;
  collectionSlug: string;
  fields: readonly ContentField[];
  gates: readonly CollectionPublishIssue[];
  locale: "en" | "ar";
  values: FormRecord;
  warnings: readonly CollectionPublishIssue[];
}>;

const emptyContentState: ContentActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
};
const emptyOptions: [] = [];
const doNothing = () => undefined;

export function CollectionWizardReview({
  collectionId,
  collectionSlug,
  fields,
  gates,
  locale,
  values,
  warnings,
}: Props) {
  const adminT = useTranslations("Admin");
  const t = useTranslations("Admin.content.wizard");
  const {
    queueTextFieldChange,
    saveBeforeLeaving,
    status,
  } = useCollectionWizardAutosave(collectionId);
  const [publishing, startPublishing] = useTransition();
  const firstGate = gates[0];

  function publish() {
    if (publishing) return;
    startPublishing(async () => {
      if (!(await saveBeforeLeaving())) return;
      await publishCollectionFromWizard(collectionId, locale);
    });
  }

  return (
    <div className="project-review" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="project-review-header">
        <h2>{t("collectionReview.heading")}</h2>
        <p>
          {firstGate
            ? t("collectionReview.blockedIntro")
            : t(warnings.length ? "review.warningsIntro" : "review.cleanIntro")}
        </p>
      </header>

      <div className="project-review-body">
        <div className="project-review-checks">
          {gates.length ? (
            <IssueGroup
              collectionId={collectionId}
              issues={gates}
              kind="gate"
              label={t("review.blockingHeading")}
            />
          ) : null}
          {warnings.length ? (
            <IssueGroup
              collectionId={collectionId}
              issues={warnings}
              kind="warning"
              label={t("review.warningsHeading")}
            />
          ) : null}
          {!gates.length && !warnings.length ? (
            <p className="project-review-clear">
              {t("review.nothingOutstanding")}
            </p>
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

        <ProjectDraftPreview kind="story" locale={locale} slug={collectionSlug} />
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
          {t(firstGate ? "review.blockedHint" : "collectionReview.readyHint")}
        </p>
        <div className="project-review-actions">
          <Link
            className="btn btn-ghost"
            href={`/admin/content/collections/${collectionId}/wizard/arabic`}
          >
            {t("review.back")}
          </Link>
          {firstGate ? (
            <Link
              className="btn project-review-publish"
              href={collectionPublishIssueHref(collectionId, firstGate)}
            >
              {t("collectionReview.publish")}
            </Link>
          ) : (
            <button
              className="btn project-review-publish"
              onClick={publish}
              type="button"
            >
              {t(
                publishing
                  ? "collectionReview.publishing"
                  : "collectionReview.publish",
              )}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

function IssueGroup({
  collectionId,
  issues,
  kind,
  label,
}: Readonly<{
  collectionId: string;
  issues: readonly CollectionPublishIssue[];
  kind: "gate" | "warning";
  label: string;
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
              href={collectionPublishIssueHref(collectionId, issue)}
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
