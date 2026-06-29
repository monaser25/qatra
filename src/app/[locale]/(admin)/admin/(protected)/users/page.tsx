import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export default async function AdminUsersPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageUsers) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });

  return (
    <section className="admin-card" aria-labelledby="admin-users-title">
      <span className="admin-badge">{t("nav.users")}</span>
      <h1 id="admin-users-title">{t("sections.users.title")}</h1>
      <p>{t("sections.users.body")}</p>
    </section>
  );
}
