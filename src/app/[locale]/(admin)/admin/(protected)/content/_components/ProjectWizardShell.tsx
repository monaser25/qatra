import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { contentConfigs, type ContentField } from "@/lib/content/config";
import type { Database } from "@/lib/supabase/database.types";
import {
  COLLECTION_WIZARD_STEPS,
  PROJECT_WIZARD_STEPS,
  type CollectionWizardStepId,
  type ProjectWizardStepId,
  type WizardStepId,
} from "@/lib/content/wizard-steps";

import {
  ProjectWizardRail,
  type TranslatedWizardStep,
  type WizardLinkedProject,
  type WizardMediaItem,
} from "./ProjectWizardRail";

type StepState = "complete" | "blocking" | "open";
type WizardEntity = "collections" | "projects";
type WizardFieldValues = Partial<
  | Database["public"]["Tables"]["projects"]["Row"]
  | Database["public"]["Tables"]["project_collections"]["Row"]
>;

export type WizardStepState = Readonly<{
  step: WizardStepId;
  state: StepState;
}>;

type Props = Readonly<{
  children: ReactNode;
  currentStep: WizardStepId;
  entity: WizardEntity;
  entityId?: string;
  initialFields?: WizardFieldValues;
  initialLinkedProjects?: WizardLinkedProject[];
  initialMedia?: WizardMediaItem[];
  locale: "en" | "ar";
  steps: readonly WizardStepState[];
}>;

const fieldByEntity = {
  collections: new Map(
    contentConfigs.collections.fields.map((fieldConfig) => [
      fieldConfig.name,
      fieldConfig,
    ]),
  ),
  projects: new Map(
    contentConfigs.projects.fields.map((fieldConfig) => [
      fieldConfig.name,
      fieldConfig,
    ]),
  ),
};

export const PRE_DRAFT_PROJECT_STEPS = PROJECT_WIZARD_STEPS.map(({ id }) => ({
  step: id,
  state: "open" as const,
}));

export const PRE_DRAFT_COLLECTION_STEPS = COLLECTION_WIZARD_STEPS.map(
  ({ id }) => ({
    step: id,
    state: "open" as const,
  }),
);

// The pre-draft screen collects exactly the columns `createProjectDraft` writes,
// which are the only two the projects table insists on. Naming them here rather
// than filtering on `required` keeps the two lists tied together: marking another
// field required would otherwise put it on screen, where what the author typed
// into it would be silently discarded on submit.
const PROJECT_DRAFT_FIELD_NAMES: readonly string[] = ["title_en", "slug"];

export const PROJECT_DRAFT_FIELDS = projectFieldsForStep("basics").filter(
  (fieldConfig) => PROJECT_DRAFT_FIELD_NAMES.includes(fieldConfig.name),
);

const COLLECTION_DRAFT_FIELD_NAMES: readonly string[] = [
  "title_en",
  "slug",
  "summary_en",
];

export const COLLECTION_DRAFT_FIELDS = collectionFieldsForStep("story").filter(
  (fieldConfig) => COLLECTION_DRAFT_FIELD_NAMES.includes(fieldConfig.name),
);

export async function ProjectWizardShell({
  children,
  currentStep,
  entity,
  entityId,
  initialFields = {},
  initialLinkedProjects = [],
  initialMedia = [],
  locale,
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
        <h1 id="project-wizard-title">
          {t(entity === "collections" ? "collectionHeading" : "heading")}
        </h1>
      </header>
      <ProjectWizardRail
        currentStep={currentStep}
        entity={entity}
        entityId={entityId}
        initialFields={initialFields}
        initialLinkedProjects={initialLinkedProjects}
        initialMedia={initialMedia}
        initialSteps={translatedSteps}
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
  return wizardFieldsForStep("projects", stepId);
}

export function collectionFieldsForStep(
  stepId: CollectionWizardStepId,
): ContentField[] {
  return wizardFieldsForStep("collections", stepId);
}

function wizardFieldsForStep(
  entity: WizardEntity,
  stepId: WizardStepId,
): ContentField[] {
  const wizardSteps: readonly Readonly<{
    id: WizardStepId;
    fields: readonly string[];
  }>[] = entity === "projects" ? PROJECT_WIZARD_STEPS : COLLECTION_WIZARD_STEPS;
  const fieldNames = wizardSteps.find(({ id }) => id === stepId)!.fields;
  const configuredFields = fieldByEntity[entity];
  return fieldNames.map((fieldName) => {
    const fieldConfig = configuredFields.get(fieldName);
    if (!fieldConfig) {
      throw new Error(
        `${entity} wizard field is not configured: ${fieldName}`,
      );
    }
    return fieldConfig;
  });
}
