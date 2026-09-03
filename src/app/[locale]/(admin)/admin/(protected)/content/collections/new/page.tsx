import { setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

import { CollectionDraftForm } from "../../_components/CollectionWizardFields";
import {
  COLLECTION_DRAFT_FIELDS,
  PRE_DRAFT_COLLECTION_STEPS,
  ProjectWizardShell,
} from "../../_components/ProjectWizardShell";

type Locale = (typeof routing.locales)[number];
type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const dynamic = "force-dynamic";

export default async function NewCollectionPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  return (
    <ProjectWizardShell
      currentStep="story"
      entity="collections"
      locale={locale}
      steps={PRE_DRAFT_COLLECTION_STEPS}
    >
      <CollectionDraftForm fields={COLLECTION_DRAFT_FIELDS} locale={locale} />
    </ProjectWizardShell>
  );
}
