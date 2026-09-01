import { setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { evaluatePublishability } from "@/lib/content/publishability";
import { getEditRecord, getProjectMedia } from "@/lib/content/queries";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function ProjectWizardResumePage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const [project, media] = await Promise.all([
    getEditRecord("projects", id),
    getProjectMedia(id),
  ]);
  if (!project) {
    redirect({ href: "/admin/content/projects", locale });
    return null;
  }

  const { resumeStep } = evaluatePublishability({
    entity: "projects",
    fields: project,
    media,
  });

  redirect({ href: `/admin/content/projects/${id}/wizard/${resumeStep}`, locale });
}
