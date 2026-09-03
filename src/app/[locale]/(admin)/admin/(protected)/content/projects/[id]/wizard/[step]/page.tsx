import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { evaluatePublishability } from "@/lib/content/publishability";
import { getEditRecord, getProjectMedia } from "@/lib/content/queries";
import {
  PROJECT_WIZARD_STEPS,
  type ProjectWizardStepId,
} from "@/lib/content/wizard-steps";

import { ProjectWizardFields } from "../../../../_components/ProjectWizardFields";
import { ProjectWizardMediaStep } from "../../../../_components/ProjectWizardMediaStep";
import { ProjectWizardReview } from "../../../../_components/ProjectWizardReview";
import {
  ProjectWizardShell,
  projectFieldsForStep,
} from "../../../../_components/ProjectWizardShell";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string; step: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function ProjectWizardPage({ params }: Props) {
  const { id, locale: rawLocale, step: rawStep } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  if (!isProjectWizardStep(rawStep)) {
    redirect({ href: `/admin/content/projects/${id}/wizard/basics`, locale });
    return null;
  }

  const [project, media, t] = await Promise.all([
    getEditRecord("projects", id),
    getProjectMedia(id),
    getTranslations({ locale, namespace: "Admin.content.wizard" }),
  ]);
  if (!project) {
    redirect({ href: "/admin/content/projects", locale });
    return null;
  }

  const publishability = evaluatePublishability({
    entity: "projects",
    fields: project,
    media,
  });

  return (
    <ProjectWizardShell
      currentStep={rawStep}
      entity="projects"
      entityId={id}
      initialFields={project}
      initialMedia={media}
      locale={locale}
      steps={publishability.steps}
    >
      {rawStep === "review" ? (
        <ProjectWizardReview
          fields={projectFieldsForStep("review")}
          gates={publishability.gates}
          locale={locale}
          projectId={id}
          projectSlug={project.slug}
          values={project}
          warnings={publishability.warnings}
        />
      ) : rawStep === "images" ? (
        <ProjectWizardMediaStep locale={locale} projectId={id} />
      ) : (
        <ProjectWizardFields
          fields={stepRendersFields(rawStep) ? projectFieldsForStep(rawStep) : []}
          legend={t(`steps.${rawStep}.name`)}
          locale={locale}
          projectId={id}
          showArabicDraft={rawStep === "arabic"}
          step={rawStep}
          values={project}
        />
      )}
    </ProjectWizardShell>
  );
}

function isProjectWizardStep(step: string): step is ProjectWizardStepId {
  return PROJECT_WIZARD_STEPS.some(({ id }) => id === step);
}

function stepRendersFields(step: ProjectWizardStepId) {
  return step === "basics" || step === "story" || step === "arabic";
}
