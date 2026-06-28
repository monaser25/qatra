import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/supabase/auth";

import "../admin.css";
import { LoginForm } from "./LoginForm";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string | string[] }>;
}>;

function loginErrorCode(error: string | string[] | undefined) {
  const code = Array.isArray(error) ? error[0] : error;
  return code === "no_access" ? code : undefined;
}

export default async function AdminLoginPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const user = await getCurrentUser();
  if (user) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });
  const { error } = await searchParams;

  return (
    <main className="admin-page admin-login">
      <section className="admin-panel" aria-labelledby="admin-login-title">
        <span className="admin-badge">{t("brand")}</span>
        <h1 id="admin-login-title">{t("login.title")}</h1>
        <LoginForm initialError={loginErrorCode(error)} />
      </section>
    </main>
  );
}
