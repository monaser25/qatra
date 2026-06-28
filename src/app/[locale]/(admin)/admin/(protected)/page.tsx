import { getTranslations } from "next-intl/server";

import { getCurrentProfile } from "@/lib/supabase/auth";

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export default async function AdminHomePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Admin" });
  const profile = await getCurrentProfile();
  const name = profile?.full_name || profile?.email || "";

  return (
    <section className="admin-card" aria-labelledby="admin-home-title">
      <span className="admin-badge">
        {profile ? t(`roles.${profile.role}`) : t("home.placeholder")}
      </span>
      <h1 id="admin-home-title">{t("home.title")}</h1>
      <p>{t("home.welcome", { name })}</p>
    </section>
  );
}
