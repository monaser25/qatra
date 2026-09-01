import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { contentConfigs, type ContentField } from "@/lib/content/config";
import type { Database } from "@/lib/supabase/database.types";
import {
  PROJECT_WIZARD_STEPS,
  type ProjectWizardStepId,
} from "@/lib/content/wizard-steps";

import {
  ProjectWizardRail,
  type TranslatedWizardStep,
  type WizardMediaItem,
} from "./ProjectWizardRail";

type StepState = "complete" | "blocking" | "open";

export type ProjectWizardStepState = Readonly<{
  step: ProjectWizardStepId;
  state: StepState;
}>;

type Props = Readonly<{
  children: ReactNode;
  currentStep: ProjectWizardStepId;
  initialFields?: Partial<
    Database["public"]["Tables"]["projects"]["Row"]
  >;
  initialMedia?: WizardMediaItem[];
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
  initialFields = {},
  initialMedia = [],
  locale,
  projectId,
  steps,
}: Props) {
  const t = await getTranslations({ locale, namespace: "Admin.content.wizard" });
  const translatedSteps: TranslatedWizardStep[] = steps.map(
    ({ state, step }) => ({
      step,
      state,
      name: t(`steps.${step}.name`),
      hint: t(`steps.${step}.hint`),
    }),
  );
  const stateLabels = {
    complete: t("states.complete"),
    blocking: t("states.blocking"),
    open: t("states.open"),
  };

  return (
    <section
      className="admin-card project-wizard"
      aria-labelledby="project-wizard-title"
    >
      <header className="project-wizard-header">
        <h1 id="project-wizard-title">{t("heading")}</h1>
      </header>
      <ProjectWizardRail
        currentStep={currentStep}
        initialFields={initialFields}
        initialMedia={initialMedia}
        initialSteps={translatedSteps}
        projectId={projectId}
        stateLabels={stateLabels}
      >
        {children}
      </ProjectWizardRail>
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
