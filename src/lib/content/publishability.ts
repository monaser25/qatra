import {
  COLLECTION_WIZARD_STEPS,
  PROJECT_WIZARD_STEPS,
  type CollectionWizardStepId,
  type ProjectWizardStepId,
  type WizardStepId,
} from "@/lib/content/wizard-steps";
import {
  dimensionsMatchPreset,
  PROJECT_MEDIA_PRESETS,
} from "@/lib/content/media-rules";
import type { Database } from "@/lib/supabase/database.types";

type ProjectFieldValues = Partial<
  Database["public"]["Tables"]["projects"]["Row"]
>;
type CollectionFieldValues = Partial<
  Database["public"]["Tables"]["project_collections"]["Row"]
>;
type ProjectMediaRow = Pick<
  Database["public"]["Tables"]["project_media"]["Row"],
  "type" | "is_cover" | "width" | "height" | "alt_en"
>;
type LinkedProjectRow = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  "id" | "state"
>;

type PublishabilityInput =
  | {
      entity: "projects";
      fields: ProjectFieldValues;
      media: readonly ProjectMediaRow[];
    }
  | {
      entity: "collections";
      fields: CollectionFieldValues;
      linkedProjects: readonly LinkedProjectRow[];
    };

type StepState = "complete" | "blocking" | "open";
type PublishIssue<Step extends WizardStepId = WizardStepId> = {
  step: Step;
  messageKey: string;
  count?: number;
};
type WizardStepState<Step extends WizardStepId = WizardStepId> = {
  step: Step;
  state: StepState;
};

type Publishability<Step extends WizardStepId = WizardStepId> = {
  steps: readonly WizardStepState<Step>[];
  resumeStep: Step;
  gates: readonly PublishIssue<Step>[];
  warnings: readonly PublishIssue<Step>[];
  canPublish: boolean;
};

// A project is never evaluated into a collection's steps, or the reverse, so the
// entity decides which step ids can come back. Without these overloads every
// caller ends up asserting that for itself, which is the same claim made in more
// places and checked in none of them.
export function evaluatePublishability(
  input: Extract<PublishabilityInput, { entity: "projects" }>,
): Publishability<ProjectWizardStepId>;
export function evaluatePublishability(
  input: Extract<PublishabilityInput, { entity: "collections" }>,
): Publishability<CollectionWizardStepId>;
export function evaluatePublishability(
  input: PublishabilityInput,
): Publishability;
export function evaluatePublishability(input: PublishabilityInput): Publishability {
  const gates = input.entity === "projects"
    ? projectGates(input.media)
    : collectionGates(input.linkedProjects);
  const warnings = input.entity === "projects"
    ? projectWarnings(input.fields, input.media)
    : collectionWarnings(input.fields);
  const wizardSteps = input.entity === "projects"
    ? PROJECT_WIZARD_STEPS
    : COLLECTION_WIZARD_STEPS;
  const steps = wizardSteps.map(({ id, fields }) => ({
    step: id,
    state: stepState(id, fields, input.fields, gates),
  }));
  const resumeStep = steps.find(({ state }) => state !== "complete")?.step
    ?? steps[steps.length - 1]!.step;

  return { steps, resumeStep, gates, warnings, canPublish: gates.length === 0 };
}

function projectGates(media: readonly ProjectMediaRow[]): PublishIssue[] {
  return projectHasPublishableCover(media)
    ? []
    : [gate("images", "content.publish.gates.projectCoverRequired")];
}

function collectionGates(
  linkedProjects: readonly LinkedProjectRow[],
): PublishIssue[] {
  if (linkedProjects.length === 0) {
    return [gate("projects", "content.publish.gates.collectionProjectsRequired")];
  }
  return linkedProjects.some((project) => project.state === "published")
    ? []
    : [gate("projects", "content.publish.gates.collectionPublishedProjectRequired")];
}

function projectWarnings(
  fields: ProjectFieldValues,
  media: readonly ProjectMediaRow[],
): PublishIssue[] {
  return [
    ...fieldWarnings(fields, stepFields(PROJECT_WIZARD_STEPS, "arabic")),
    ...galleryAltWarning(media),
    ...seoWarning(fields),
  ];
}

function collectionWarnings(fields: CollectionFieldValues): PublishIssue[] {
  return [
    ...fieldWarnings(fields, stepFields(COLLECTION_WIZARD_STEPS, "arabic")),
    ...seoWarning(fields),
  ];
}

// Looked up by id rather than by position: the step order is a presentation
// decision and will move, but which step owns the Arabic fields will not.
function stepFields<
  Step extends { readonly id: string; readonly fields: readonly string[] },
>(steps: readonly Step[], id: Step["id"]): readonly string[] {
  return steps.find((step) => step.id === id)?.fields ?? [];
}

function fieldWarnings(fields: object, arabicFields: readonly string[]): PublishIssue[] {
  const titleIsPresent = fieldIsPresent(fieldValue(fields, "title_ar"));
  const otherArabicFields = arabicFields.filter((field) => field !== "title_ar");
  return [
    ...(!titleIsPresent
      ? [warning("arabic", "content.publish.warnings.arabicTitleEmpty")]
      : []),
    ...(otherArabicFields.some((field) => !fieldIsPresent(fieldValue(fields, field)))
      ? [warning("arabic", "content.publish.warnings.arabicStoryIncomplete")]
      : []),
  ];
}

function galleryAltWarning(media: readonly ProjectMediaRow[]): PublishIssue[] {
  const count = media.filter(
    (mediaRow) =>
      mediaRow.type === "image" &&
      !mediaRow.is_cover &&
      !fieldIsPresent(mediaRow.alt_en),
  ).length;
  return count === 0
    ? []
    : [warning("images", "content.publish.warnings.galleryAltMissing", count)];
}

function seoWarning(fields: object): PublishIssue[] {
  return fieldIsPresent(fieldValue(fields, "seo_description_en"))
    ? []
    : [warning("review", "content.publish.warnings.seoDescriptionMissing")];
}

function stepState(
  step: WizardStepId,
  fields: readonly string[],
  fieldValues: object,
  gates: readonly PublishIssue[],
): StepState {
  if (step === "review") {
    return gates.length === 0 && fieldsAreComplete(fieldValues, fields)
      ? "complete"
      : "open";
  }
  if (gates.some((gateIssue) => gateIssue.step === step)) return "blocking";
  return fieldsAreComplete(fieldValues, fields) ? "complete" : "open";
}

function fieldsAreComplete(
  fields: object,
  fieldNames: readonly string[],
) {
  return fieldNames.every((fieldName) => fieldIsPresent(fieldValue(fields, fieldName)));
}

function fieldValue(fields: object, fieldName: string) {
  return (fields as Record<string, unknown>)[fieldName];
}

function projectHasPublishableCover(media: readonly ProjectMediaRow[]) {
  return media.some((mediaRow) => {
    const { width, height } = mediaRow;
    return (
      mediaRow.type === PROJECT_MEDIA_PRESETS.cover.accepts &&
      mediaRow.is_cover &&
      width !== null &&
      height !== null &&
      dimensionsMatchPreset("cover", { width, height }) &&
      fieldIsPresent(mediaRow.alt_en)
    );
  });
}

function fieldIsPresent(fieldValue: unknown) {
  if (fieldValue === null || fieldValue === undefined) return false;
  if (Array.isArray(fieldValue)) return fieldValue.length > 0;
  return typeof fieldValue === "string" ? fieldValue.trim().length > 0 : true;
}

function gate(step: WizardStepId, messageKey: string): PublishIssue {
  return { step, messageKey };
}

function warning(
  step: WizardStepId,
  messageKey: string,
  count?: number,
): PublishIssue {
  return count === undefined ? { step, messageKey } : { step, messageKey, count };
}
