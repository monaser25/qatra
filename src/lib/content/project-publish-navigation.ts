import type { ProjectWizardStepId } from "@/lib/content/wizard-steps";

export type ProjectPublishIssue = Readonly<{
  step: ProjectWizardStepId;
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

export function projectPublishIssueHref(
  projectId: string,
  issue: ProjectPublishIssue,
) {
  const stepHref =
    `/admin/content/projects/${projectId}/wizard/${issue.step}` as const;
  const target = ISSUE_TARGETS[issue.messageKey];
  return target ? `${stepHref}#${target}` : stepHref;
}
