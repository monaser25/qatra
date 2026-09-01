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
import type { ProjectMediaRow } from "@/lib/content/media-actions";
import { evaluatePublishability } from "@/lib/content/publishability";
import type { Database } from "@/lib/supabase/database.types";
import type { ProjectWizardStepId } from "@/lib/content/wizard-steps";

type StepState = "complete" | "blocking" | "open";
type ProjectFieldValues = Partial<
  Database["public"]["Tables"]["projects"]["Row"]
>;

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
  step: ProjectWizardStepId;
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

type Props = Readonly<{
  children: ReactNode;
  currentStep: ProjectWizardStepId;
  initialFields: ProjectFieldValues;
  initialMedia: WizardMediaItem[];
  initialSteps: readonly TranslatedWizardStep[];
  projectId?: string;
  stateLabels: Readonly<Record<StepState, string>>;
}>;

const WizardStateContext = createContext<WizardStateContextValue | null>(null);

export function ProjectWizardRail({
  children,
  currentStep,
  initialFields,
  initialMedia,
  initialSteps,
  projectId,
  stateLabels,
}: Props) {
  const [fieldValues] = useState(initialFields);
  const [mediaRows, setMediaRows] = useState(() => sortMediaRows(initialMedia));
  const [hasLocalChanges, setHasLocalChanges] = useState(false);
  const liveSteps = evaluatePublishability({
    entity: "projects",
    fields: fieldValues,
    media: mediaRows,
  }).steps;
  const displayedSteps = hasLocalChanges && projectId ? liveSteps : initialSteps;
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

  const wizardState = useMemo(
    () => ({
      mediaRows,
      replaceMediaRows,
      updateMediaRows,
    }),
    [mediaRows, replaceMediaRows, updateMediaRows],
  );

  return (
    <WizardStateContext.Provider value={wizardState}>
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
                className={isCurrentStep || !projectId ? rowClassName : undefined}
                key={stepCopy.step}
              >
                {isCurrentStep || !projectId ? content : (
                  <Link
                    className={rowClassName}
                    href={`/admin/content/projects/${projectId}/wizard/${stepCopy.step}`}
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
