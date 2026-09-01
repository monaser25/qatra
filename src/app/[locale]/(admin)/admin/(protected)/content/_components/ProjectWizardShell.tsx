import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { contentConfigs, type ContentField } from "@/lib/content/config";
import {
  PROJECT_WIZARD_STEPS,
  type ProjectWizardStepId,
} from "@/lib/content/wizard-steps";

type StepState = "complete" | "blocking" | "open";

export type ProjectWizardStepState = Readonly<{
  step: ProjectWizardStepId;
  state: StepState;
}>;

type Props = Readonly<{
  children: ReactNode;
  currentStep: ProjectWizardStepId;
  locale: "en" | "ar";
  projectId?: string;
  steps: readonly ProjectWizardStepState[];
}>;

const projectFieldByName = new Map(
  contentConfigs.projects.fields.map((fieldConfig) => [fieldConfig.name, fieldConfig]),
);

export const PRE_DRAFT_PROJECT_STEPS = PROJECT_WIZARD_STEPS.map(({ id }) => ({
  step: id,
  state: "open" as const,
}));

// The pre-draft screen collects exactly the columns `createProjectDraft` writes,
// which are the only two the projects table insists on. Naming them here rather
// than filtering on `required` keeps the two lists tied together: marking another
// field required would otherwise put it on screen, where what the author typed
// into it would be silently discarded on submit.
const DRAFT_FIELD_NAMES: readonly string[] = ["title_en", "slug"];

export const PROJECT_DRAFT_FIELDS = projectFieldsForStep("basics").filter(
  (fieldConfig) => DRAFT_FIELD_NAMES.includes(fieldConfig.name),
);

export async function ProjectWizardShell({
  children,
  currentStep,
  locale,
  projectId,
  steps,
}: Props) {
  const t = await getTranslations({ locale, namespace: "Admin.content.wizard" });

  return (
    <section
      className="admin-card project-wizard"
      aria-labelledby="project-wizard-title"
    >
      <header className="project-wizard-header">
        <h1 id="project-wizard-title">{t("heading")}</h1>
      </header>
      <div className="project-wizard-layout">
        <ol className="project-wizard-rail">
          {steps.map(({ state, step }, index) => {
            const isCurrentStep = step === currentStep;
            const rowClassName = `project-wizard-rail-row is-${state}${
              isCurrentStep ? " is-current" : ""
            }`;
            const stepCopy = <>
              <span className="project-wizard-glyph" aria-hidden="true">
                {stepGlyph(state, index)}
              </span>
              <span className="project-wizard-step-copy">
                <strong>{t(`steps.${step}.name`)}</strong>
                {/* The glyph is the only thing carrying the step's state, and it
                    is hidden from assistive tech, so the state is said here too.
                    Without this a screen reader hears every row identically. */}
                <span className="admin-visually-hidden">
                  {t(`states.${state}`)}
                </span>
                <span>{t(`steps.${step}.hint`)}</span>
              </span>
            </>;

            return (
              <li
                aria-current={isCurrentStep ? "step" : undefined}
                className={isCurrentStep || !projectId ? rowClassName : undefined}
                key={step}
              >
                {isCurrentStep || !projectId ? stepCopy : (
                  <Link
                    className={rowClassName}
                    href={`/admin/content/projects/${projectId}/wizard/${step}`}
                  >
                    {stepCopy}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
        <div className="project-wizard-panel">{children}</div>
      </div>
    </section>
  );
}

export function projectFieldsForStep(
  stepId: ProjectWizardStepId,
): ContentField[] {
  const fieldNames = PROJECT_WIZARD_STEPS.find(({ id }) => id === stepId)!.fields;
  return fieldNames.map((fieldName) => {
    const fieldConfig = projectFieldByName.get(fieldName);
    if (!fieldConfig) {
      throw new Error(`Project wizard field is not configured: ${fieldName}`);
    }
    return fieldConfig;
  });
}

function stepGlyph(state: StepState, index: number) {
  if (state === "complete") return "✓";
  if (state === "blocking") return "!";
  return String(index + 1);
}
