import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { capabilitiesFor } from "@/lib/auth/capabilities";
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
  setRequestLocale(locale);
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

  const capabilities = capabilitiesFor(profile.role);
  const logoutAction = signOutAndRedirect.bind(null, locale);

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="admin-brand">
            <span>{t("brand")}</span>
            <strong>{t("shell.title")}</strong>
          </div>
          <nav className="admin-nav" aria-label={t("shell.title")}>
            <Link className="admin-nav-link" href="/admin">
              {t("nav.home")}
            </Link>
            {capabilities.canManageContent && (
              <Link className="admin-nav-link" href="/admin/content">
                {t("nav.content")}
              </Link>
            )}
            {capabilities.canManageInquiries && (
              <Link className="admin-nav-link" href="/admin/inquiries">
                {t("nav.inquiries")}
              </Link>
            )}
            {capabilities.canManageUsers && (
              <Link className="admin-nav-link" href="/admin/users">
                {t("nav.users")}
              </Link>
            )}
            {capabilities.isAdmin && (
              <Link className="admin-nav-link" href="/admin/settings">
                {t("nav.settings")}
              </Link>
            )}
          </nav>
          <div className="admin-account">
            <div className="admin-account-meta">
              <span>{user.email}</span>
              <small className="admin-badge">{t(`roles.${profile.role}`)}</small>
            </div>
            <Link className="btn btn-ghost btn-sm" href="/">
              {t("nav.viewSite")}
            </Link>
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
