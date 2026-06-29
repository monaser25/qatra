import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { stripKnownLocalePrefix } from "@/i18n/paths";
import { routing } from "@/i18n/routing";
import { safeRelativePath } from "@/lib/supabase/auth-callback";
import { signInWithPassword } from "@/lib/supabase/actions";
import { getCurrentUser } from "@/lib/supabase/auth";

import "../admin.css";
import { LoginForm } from "./LoginForm";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
  }>;
}>;

function loginErrorCode(error: string | string[] | undefined) {
  const code = Array.isArray(error) ? error[0] : error;
  return code === "no_access" ? code : undefined;
}

function searchParamValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminLoginPage({ params, searchParams }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { error, next } = await searchParams;
  const nextPath = safeRelativePath(searchParamValue(next) ?? null);

  const user = await getCurrentUser();
  if (user) {
    redirect({
      href: stripKnownLocalePrefix(nextPath ?? "/admin"),
      locale,
    });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });
  const signInAction = signInWithPassword.bind(null, locale);

  return (
    <main className="admin-page admin-login">
      <section className="admin-panel" aria-labelledby="admin-login-title">
        <span className="admin-badge">{t("brand")}</span>
        <h1 id="admin-login-title">{t("login.title")}</h1>
        <LoginForm
          action={signInAction}
          initialError={loginErrorCode(error)}
          nextPath={nextPath ?? undefined}
        />
      </section>
    </main>
  );
}
