import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { collectionProjectGroups } from "@/lib/content/collection-project-order";
import { evaluatePublishability } from "@/lib/content/publishability";
import {
  getCollectionRelationLinks,
  getCollectionWizardProjects,
  getEditRecord,
} from "@/lib/content/queries";
import {
  COLLECTION_WIZARD_STEPS,
  type CollectionWizardStepId,
} from "@/lib/content/wizard-steps";

import { CollectionProjectPicker } from "../../../../_components/CollectionProjectPicker";
import { CollectionWizardFields } from "../../../../_components/CollectionWizardFields";
import { CollectionWizardReview } from "../../../../_components/CollectionWizardReview";
import {
  collectionFieldsForStep,
  ProjectWizardShell,
} from "../../../../_components/ProjectWizardShell";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string; step: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function CollectionWizardPage({ params }: Props) {
  const { id, locale: rawLocale, step: rawStep } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  if (!isCollectionWizardStep(rawStep)) {
    redirect({
      href: `/admin/content/collections/${id}/wizard/story`,
      locale,
    });
    return null;
  }

  const [collection, relations, projects, t] = await Promise.all([
    getEditRecord("collections", id),
    getCollectionRelationLinks(id),
    getCollectionWizardProjects(),
    getTranslations({ locale, namespace: "Admin.content.wizard" }),
  ]);
  if (!collection) {
    redirect({ href: "/admin/content/collections", locale });
    return null;
  }

  const linkedProjects = collectionProjectGroups(
    projects,
    relations.projects.map(({ projectId }) => projectId),
  ).chosen;
  const publishability = evaluatePublishability({
    entity: "collections",
    fields: collection,
    linkedProjects,
  });

  return (
    <ProjectWizardShell
      currentStep={rawStep}
      entity="collections"
      entityId={id}
      initialFields={collection}
      initialLinkedProjects={linkedProjects}
      locale={locale}
      steps={publishability.steps}
    >
      {rawStep === "review" ? (
        <CollectionWizardReview
          collectionId={id}
          collectionSlug={collection.slug}
          fields={collectionFieldsForStep("review")}
          gates={publishability.gates}
          locale={locale}
          values={collection}
          warnings={publishability.warnings}
        />
      ) : rawStep === "projects" ? (
        <CollectionProjectPicker
          collectionId={id}
          locale={locale}
          projects={projects}
        />
      ) : (
        <CollectionWizardFields
          collectionId={id}
          fields={collectionFieldsForStep(rawStep)}
          legend={t(`steps.${rawStep}.name`)}
          locale={locale}
          step={rawStep}
          values={collection}
        />
      )}
    </ProjectWizardShell>
  );
}

function isCollectionWizardStep(
  step: string,
): step is CollectionWizardStepId {
  return COLLECTION_WIZARD_STEPS.some(({ id }) => id === step);
}
