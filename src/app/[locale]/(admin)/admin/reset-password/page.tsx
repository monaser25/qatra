import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { updatePassword } from "@/lib/supabase/actions";
import { getCurrentUser } from "@/lib/supabase/auth";

import "../admin.css";
import { ResetPasswordForm } from "./ResetPasswordForm";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (!user) {
    redirect({ href: "/admin/login", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });
  const updatePasswordAction = updatePassword.bind(null, locale);

  return (
    <main className="admin-page admin-login">
      <section className="admin-panel" aria-labelledby="admin-reset-title">
        <span className="admin-badge">{t("brand")}</span>
        <h1 id="admin-reset-title">{t("reset.title")}</h1>
        <p className="admin-panel-copy">{t("reset.description")}</p>
        <ResetPasswordForm action={updatePasswordAction} />
      </section>
    </main>
  );
}
