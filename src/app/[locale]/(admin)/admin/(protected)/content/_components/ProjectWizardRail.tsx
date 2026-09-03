"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { Link } from "@/i18n/navigation";
import type { CollectionWizardProject } from "@/lib/content/collection-project-order";
import type { ProjectMediaRow } from "@/lib/content/media-actions";
import { evaluatePublishability } from "@/lib/content/publishability";
import type { Database } from "@/lib/supabase/database.types";
import type { WizardStepId } from "@/lib/content/wizard-steps";

type StepState = "complete" | "blocking" | "open";
type ProjectFieldValues = Partial<
  Database["public"]["Tables"]["projects"]["Row"]
>;
type CollectionFieldValues = Partial<
  Database["public"]["Tables"]["project_collections"]["Row"]
>;
type WizardEntity = "collections" | "projects";
type WizardFieldValues = CollectionFieldValues | ProjectFieldValues;

export type WizardLinkedProject = CollectionWizardProject;

export type WizardMediaItem = Pick<
  ProjectMediaRow,
  | "id"
  | "type"
  | "storage_path"
  | "alt_en"
  | "alt_ar"
  | "caption_en"
  | "caption_ar"
  | "is_cover"
  | "sort_order"
  | "mime_type"
  | "size_bytes"
  | "width"
  | "height"
> & { publicUrl: string };

export type TranslatedWizardStep = Readonly<{
  step: WizardStepId;
  state: StepState;
  name: string;
  hint: string;
}>;

type WizardMediaRowsUpdater = (
  currentRows: WizardMediaItem[],
) => WizardMediaItem[];

type WizardStateContextValue = Readonly<{
  mediaRows: WizardMediaItem[];
  replaceMediaRows: (nextRows: WizardMediaItem[]) => void;
  updateMediaRows: (updater: WizardMediaRowsUpdater) => void;
}>;

type CollectionWizardStateContextValue = Readonly<{
  firstGateMessageKey: string | null;
  linkedProjects: WizardLinkedProject[];
  replaceLinkedProjects: (nextProjects: WizardLinkedProject[]) => void;
}>;

type Props = Readonly<{
  children: ReactNode;
  currentStep: WizardStepId;
  entity: WizardEntity;
  entityId?: string;
  initialFields: WizardFieldValues;
  initialLinkedProjects: WizardLinkedProject[];
  initialMedia: WizardMediaItem[];
  initialSteps: readonly TranslatedWizardStep[];
  stateLabels: Readonly<Record<StepState, string>>;
}>;

const WizardStateContext = createContext<WizardStateContextValue | null>(null);
const CollectionWizardStateContext =
  createContext<CollectionWizardStateContextValue | null>(null);

export function ProjectWizardRail({
  children,
  currentStep,
  entity,
  entityId,
  initialFields,
  initialLinkedProjects,
  initialMedia,
  initialSteps,
  stateLabels,
}: Props) {
  const [fieldValues] = useState(initialFields);
  const [mediaRows, setMediaRows] = useState(() => sortMediaRows(initialMedia));
  const [linkedProjects, setLinkedProjects] = useState(initialLinkedProjects);
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  const livePublishability = entity === "projects"
    ? evaluatePublishability({
        entity,
        fields: fieldValues as ProjectFieldValues,
        media: mediaRows,
      })
    : evaluatePublishability({
        entity,
        fields: fieldValues as CollectionFieldValues,
        linkedProjects,
      });
  const displayedSteps = hasLocalChanges && entityId
    ? livePublishability.steps
    : initialSteps;
  const stateByStep = new Map(
    displayedSteps.map(({ state, step }) => [step, state]),
  );

  const replaceMediaRows = useCallback((nextRows: WizardMediaItem[]) => {
    setMediaRows(sortMediaRows(nextRows));
    setHasLocalChanges(true);
  }, []);

  const updateMediaRows = useCallback((updater: WizardMediaRowsUpdater) => {
    setMediaRows((currentRows) => sortMediaRows(updater(currentRows)));
    setHasLocalChanges(true);
  }, []);

  const replaceLinkedProjects = useCallback(
    (nextProjects: WizardLinkedProject[]) => {
      setLinkedProjects(nextProjects);
      setHasLocalChanges(true);
    },
    [],
  );

  const wizardState = useMemo(
    () => ({
      mediaRows,
      replaceMediaRows,
      updateMediaRows,
    }),
    [mediaRows, replaceMediaRows, updateMediaRows],
  );
  const collectionWizardState = useMemo(
    () => ({
      firstGateMessageKey: entity === "collections"
        ? livePublishability.gates[0]?.messageKey ?? null
        : null,
      linkedProjects,
      replaceLinkedProjects,
    }),
    [entity, linkedProjects, livePublishability.gates, replaceLinkedProjects],
  );

  return (
    <WizardStateContext.Provider value={wizardState}>
      <CollectionWizardStateContext.Provider value={collectionWizardState}>
        <div className="project-wizard-layout">
          <ol className="project-wizard-rail">
            {initialSteps.map((stepCopy, index) => {
              const state = stateByStep.get(stepCopy.step) ?? stepCopy.state;
              const isCurrentStep = stepCopy.step === currentStep;
              const rowClassName = `project-wizard-rail-row is-${state}${
                isCurrentStep ? " is-current" : ""
              }`;
              const content = (
                <>
                  <span className="project-wizard-glyph" aria-hidden="true">
                    {stepGlyph(state, index)}
                  </span>
                  <span className="project-wizard-step-copy">
                    <strong>{stepCopy.name}</strong>
                    <span className="admin-visually-hidden">
                      {stateLabels[state]}
                    </span>
                    <span>{stepCopy.hint}</span>
                  </span>
                </>
              );

              return (
                <li
                  aria-current={isCurrentStep ? "step" : undefined}
                  className={isCurrentStep || !entityId ? rowClassName : undefined}
                  key={stepCopy.step}
                >
                  {isCurrentStep || !entityId ? content : (
                    <Link
                      className={rowClassName}
                      href={`/admin/content/${entity}/${entityId}/wizard/${stepCopy.step}`}
                    >
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="project-wizard-panel">{children}</div>
        </div>
      </CollectionWizardStateContext.Provider>
    </WizardStateContext.Provider>
  );
}

export function useProjectWizardState() {
  const wizardState = useContext(WizardStateContext);
  if (!wizardState) {
    throw new Error("Project wizard state must be used inside its rail");
  }
  return wizardState;
}

export function useCollectionWizardState() {
  const wizardState = useContext(CollectionWizardStateContext);
  if (!wizardState) {
    throw new Error("Collection wizard state must be used inside its rail");
  }
  return wizardState;
}

function sortMediaRows(mediaRows: WizardMediaItem[]) {
  return [...mediaRows].sort((firstRow, secondRow) =>
    firstRow.sort_order - secondRow.sort_order
  );
}

function stepGlyph(state: StepState, index: number) {
  if (state === "complete") return "✓";
  if (state === "blocking") return "!";
  return String(index + 1);
}
