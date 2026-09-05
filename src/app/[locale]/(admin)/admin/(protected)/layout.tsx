import { cookies } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { capabilitiesFor } from "@/lib/auth/capabilities";
import { getCurrentProfile, getCurrentUser } from "@/lib/supabase/auth";
import { signOut, signOutAndRedirect } from "@/lib/supabase/actions";

import { AdminIcon } from "./_components/AdminIcon";
import { AdminShell } from "./_components/AdminShell";
import {
  ADMIN_SIDEBAR_COOKIE,
  isAdminSidebarCollapsed,
} from "./_components/admin-sidebar-cookie";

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
  const sidebarCollapsed = isAdminSidebarCollapsed(
    (await cookies()).get(ADMIN_SIDEBAR_COOKIE)?.value,
  );

  return (
    <AdminShell
      collapseLabel={t("shell.collapseSidebar")}
      defaultCollapsed={sidebarCollapsed}
      expandLabel={t("shell.expandSidebar")}
      sidebar={
        <>
          <div className="admin-brand">
            <span aria-hidden="true" className="admin-brand-mark">
              Q
            </span>
            <span className="admin-brand-copy">
              <span>{t("brand")}</span>
              <strong>{t("shell.title")}</strong>
            </span>
          </div>
          <nav className="admin-nav" aria-label={t("shell.title")}>
            <Link className="admin-nav-link" href="/admin">
              <AdminIcon name="home" />
              <span className="admin-nav-label">{t("nav.home")}</span>
            </Link>
            {capabilities.canManageContent && (
              <Link className="admin-nav-link" href="/admin/content">
                <AdminIcon name="content" />
                <span className="admin-nav-label">{t("nav.content")}</span>
              </Link>
            )}
            {capabilities.canManageInquiries && (
              <Link className="admin-nav-link" href="/admin/inquiries">
                <AdminIcon name="inquiries" />
                <span className="admin-nav-label">{t("nav.inquiries")}</span>
              </Link>
            )}
            {capabilities.canManageUsers && (
              <Link className="admin-nav-link" href="/admin/users">
                <AdminIcon name="users" />
                <span className="admin-nav-label">{t("nav.users")}</span>
              </Link>
            )}
            {capabilities.isAdmin && (
              <Link className="admin-nav-link" href="/admin/settings">
                <AdminIcon name="settings" />
                <span className="admin-nav-label">{t("nav.settings")}</span>
              </Link>
            )}
          </nav>
          <div className="admin-account">
            <div className="admin-account-meta">
              <span>{user.email}</span>
              <small className="admin-badge">{t(`roles.${profile.role}`)}</small>
            </div>
            <Link className="btn btn-ghost btn-sm admin-account-action" href="/">
              <AdminIcon name="viewSite" />
              <span className="admin-account-label">{t("nav.viewSite")}</span>
            </Link>
            <form action={logoutAction}>
              <button
                className="btn btn-ghost btn-sm admin-account-action"
                type="submit"
              >
                <AdminIcon name="logout" />
                <span className="admin-account-label">{t("logout")}</span>
              </button>
            </form>
          </div>
        </>
      }
    >
      {children}
    </AdminShell>
  );
}
