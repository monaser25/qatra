import { getTranslations, setRequestLocale } from "next-intl/server";

import {
  getCurrentProfileWithCapabilities,
  type RoleCapabilities,
} from "@/lib/auth/capabilities";

type RoleSummaryKey = "admin" | "editor" | "sales" | "viewer";

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

function roleSummaryKey(capabilities: RoleCapabilities): RoleSummaryKey {
  if (capabilities.isAdmin) return "admin";
  if (capabilities.canManageContent) return "editor";
  if (capabilities.canManageInquiries) return "sales";
  return "viewer";
}

export default async function AdminHomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "Admin" });
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  const name = profile?.full_name || profile?.email || "";

  return (
    <section className="admin-card" aria-labelledby="admin-home-title">
      <span className="admin-badge">
        {profile ? t(`roles.${profile.role}`) : t("home.placeholder")}
      </span>
      <h1 id="admin-home-title">{t("home.title")}</h1>
      <p>{t("home.welcome", { name })}</p>
      {profile && (
        <p className="admin-muted">
          {t(`home.roleSummary.${roleSummaryKey(capabilities)}`)}
        </p>
      )}
    </section>
  );
}
