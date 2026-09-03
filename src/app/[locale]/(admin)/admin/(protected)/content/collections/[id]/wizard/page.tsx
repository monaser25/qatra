import { setRequestLocale } from "next-intl/server";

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

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function CollectionWizardResumePage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const [collection, relations, projects] = await Promise.all([
    getEditRecord("collections", id),
    getCollectionRelationLinks(id),
    getCollectionWizardProjects(),
  ]);
  if (!collection) {
    redirect({ href: "/admin/content/collections", locale });
    return null;
  }

  const linkedProjects = collectionProjectGroups(
    projects,
    relations.projects.map(({ projectId }) => projectId),
  ).chosen;
  const { resumeStep } = evaluatePublishability({
    entity: "collections",
    fields: collection,
    linkedProjects,
  });

  redirect({
    href: `/admin/content/collections/${id}/wizard/${resumeStep}`,
    locale,
  });
}
