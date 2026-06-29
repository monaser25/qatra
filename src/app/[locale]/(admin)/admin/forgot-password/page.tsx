import { getTranslations, setRequestLocale } from "next-intl/server";

import { routing } from "@/i18n/routing";
import { requestPasswordReset } from "@/lib/supabase/actions";

import "../admin.css";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "Admin" });
  const resetAction = requestPasswordReset.bind(null, locale);

  return (
    <main className="admin-page admin-login">
      <section className="admin-panel" aria-labelledby="admin-forgot-title">
        <span className="admin-badge">{t("brand")}</span>
        <h1 id="admin-forgot-title">{t("forgot.title")}</h1>
        <p className="admin-panel-copy">{t("forgot.description")}</p>
        <ForgotPasswordForm action={resetAction} />
      </section>
    </main>
  );
}
