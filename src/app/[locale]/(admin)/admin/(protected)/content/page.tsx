import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export default async function AdminContentPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });

  return (
    <section className="admin-card" aria-labelledby="admin-content-title">
      <span className="admin-badge">{t("nav.content")}</span>
      <h1 id="admin-content-title">{t("sections.content.title")}</h1>
      <p>{t("sections.content.body")}</p>
    </section>
  );
}
