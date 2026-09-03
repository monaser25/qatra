import { setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

import { ProjectDraftForm } from "../../_components/ProjectWizardFields";
import {
  PRE_DRAFT_PROJECT_STEPS,
  PROJECT_DRAFT_FIELDS,
  ProjectWizardShell,
} from "../../_components/ProjectWizardShell";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function NewProjectPage({ params }: Props) {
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
      currentStep="basics"
      entity="projects"
      locale={locale}
      steps={PRE_DRAFT_PROJECT_STEPS}
    >
      <ProjectDraftForm fields={PROJECT_DRAFT_FIELDS} locale={locale} />
    </ProjectWizardShell>
  );
}
