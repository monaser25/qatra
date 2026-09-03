import type {
  CollectionWizardStepId,
  ProjectWizardStepId,
} from "@/lib/content/wizard-steps";

export type ProjectPublishIssue = Readonly<{
  step: ProjectWizardStepId;
  messageKey: string;
  count?: number;
}>;

export type CollectionPublishIssue = Readonly<{
  step: CollectionWizardStepId;
  messageKey: string;
  count?: number;
}>;

const ISSUE_TARGETS: Readonly<Record<string, string>> = {
  "content.publish.gates.projectCoverRequired": "project-cover-title",
  "content.publish.warnings.arabicTitleEmpty": "content-title_ar",
  "content.publish.warnings.galleryAltMissing": "project-gallery-title",
  "content.publish.warnings.seoDescriptionMissing":
    "content-seo_description_en",
};

const COLLECTION_ISSUE_TARGETS: Readonly<Record<string, string>> = {
  "content.publish.gates.collectionProjectsRequired":
    "collection-project-picker",
  "content.publish.gates.collectionPublishedProjectRequired":
    "collection-project-picker",
  "content.publish.warnings.arabicTitleEmpty": "content-title_ar",
  "content.publish.warnings.seoDescriptionMissing":
    "content-seo_description_en",
};

export function projectPublishIssueHref(
  projectId: string,
  issue: ProjectPublishIssue,
) {
  const stepHref =
    `/admin/content/projects/${projectId}/wizard/${issue.step}` as const;
  const target = ISSUE_TARGETS[issue.messageKey];
  return target ? `${stepHref}#${target}` : stepHref;
}

export function collectionPublishIssueHref(
  collectionId: string,
  issue: CollectionPublishIssue,
) {
  const stepHref =
    `/admin/content/collections/${collectionId}/wizard/${issue.step}` as const;
  const target = COLLECTION_ISSUE_TARGETS[issue.messageKey];
  return target ? `${stepHref}#${target}` : stepHref;
}
