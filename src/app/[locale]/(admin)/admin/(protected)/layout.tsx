import { getTranslations } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfile, getCurrentUser } from "@/lib/supabase/auth";
import { signOut, signOutAndRedirect } from "@/lib/supabase/actions";

import "../admin.css";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export default async function ProtectedAdminLayout({ children, params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const t = await getTranslations({ locale, namespace: "Admin" });

  const user = await getCurrentUser();
  if (!user) {
    redirect({ href: "/admin/login", locale });
    return null;
  }

  const profile = await getCurrentProfile();
  if (!profile || !profile.is_active) {
    await signOut();
    redirect({ href: "/admin/login?error=no_access", locale });
    return null;
  }

  const logoutAction = signOutAndRedirect.bind(null, locale);

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <span>{t("brand")}</span>
            <strong>{t("shell.title")}</strong>
          </div>
          <div className="admin-account">
            <div className="admin-account-meta">
              <span>{user.email}</span>
              <small className="admin-badge">{t(`roles.${profile.role}`)}</small>
            </div>
            <form action={logoutAction}>
              <button className="btn btn-ghost btn-sm" type="submit">
                {t("logout")}
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
