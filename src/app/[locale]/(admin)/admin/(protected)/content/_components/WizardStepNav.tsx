"use client";

import { useTransition, type MouseEvent } from "react";
import { useTranslations } from "next-intl";

import { Link, useRouter } from "@/i18n/navigation";
import {
  COLLECTION_WIZARD_STEPS,
  PROJECT_WIZARD_STEPS,
  type WizardStepId,
} from "@/lib/content/wizard-steps";

type WizardEntity = "collections" | "projects";

type Props = Readonly<{
  // Flushes whatever the step still owes the server and answers whether leaving
  // is safe. Steps that write on every action instead of debouncing (the media
  // step) leave it out and navigate straight away.
  beforeLeave?: () => Promise<boolean>;
  currentStep: WizardStepId;
  entity: WizardEntity;
  entityId: string;
}>;

export function WizardStepNav({
  beforeLeave,
  currentStep,
  entity,
  entityId,
}: Props) {
  const t = useTranslations("Admin.content.wizard");
  const router = useRouter();
  const [leaving, startLeaving] = useTransition();
  const stepIds = wizardStepIds(entity);
  const currentIndex = stepIds.indexOf(currentStep);
  const previousStep = currentIndex > 0 ? stepIds[currentIndex - 1] : undefined;
  const nextStep = stepIds[currentIndex + 1];

  if (!previousStep && !nextStep) return null;

  function stepHref(step: WizardStepId) {
    return `/admin/content/${entity}/${entityId}/wizard/${step}`;
  }

  // The href stays real so the step is still a link — middle-clickable, and
  // announced as one. When the step owes an autosave the click is held back
  // until that save lands, so a half-typed field is never left behind.
  function goToStep(event: MouseEvent<HTMLAnchorElement>, step: WizardStepId) {
    if (!beforeLeave) return;
    event.preventDefault();
    if (leaving) return;
    startLeaving(async () => {
      if (await beforeLeave()) router.push(stepHref(step));
    });
  }

  return (
    <div className="project-wizard-nav">
      {previousStep ? (
        <Link
          className="btn btn-ghost btn-sm"
          href={stepHref(previousStep)}
          onClick={(event) => goToStep(event, previousStep)}
        >
          {t("back")}
        </Link>
      ) : null}
      {nextStep ? (
        <Link
          aria-busy={leaving || undefined}
          className="btn btn-primary btn-sm"
          href={stepHref(nextStep)}
          onClick={(event) => goToStep(event, nextStep)}
        >
          {t(leaving ? "saveStates.saving" : "next")}
        </Link>
      ) : null}
    </div>
  );
}

function wizardStepIds(entity: WizardEntity): readonly WizardStepId[] {
  const wizardSteps: readonly Readonly<{ id: WizardStepId }>[] =
    entity === "projects" ? PROJECT_WIZARD_STEPS : COLLECTION_WIZARD_STEPS;
  return wizardSteps.map(({ id }) => id);
}
