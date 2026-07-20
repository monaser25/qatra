import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import {
  getCurrentProfileWithCapabilities,
  type RoleCapabilities,
} from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";

type RoleSummaryKey = "admin" | "editor" | "sales" | "viewer";
type ContentOverviewKey = "projects" | "collections" | "services" | "packages" | "blogPosts" | "testimonials";

type Props = Readonly<{ params: Promise<{ locale: string }> }>;

const contentDefinitions = [
  { key: "projects", table: "projects", href: "/admin/content/projects", newHref: "/admin/content/projects/new" },
  { key: "collections", table: "project_collections", href: "/admin/content/collections", newHref: "/admin/content/collections/new" },
  { key: "services", table: "services", href: "/admin/content/services", newHref: "/admin/content/services/new" },
  { key: "packages", table: "service_packages", href: "/admin/content/packages", newHref: "/admin/content/packages/new" },
  { key: "blogPosts", table: "blog_posts", href: "/admin/content/blog", newHref: "/admin/content/blog/new" },
  { key: "testimonials", table: "testimonials", href: "/admin/content/testimonials", newHref: "/admin/content/testimonials/new" },
] as const;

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
  const supabase = await createClient();

  let totalInquiries = 0;
  let newInquiries = 0;
  let latestInquiries: {
    id: string;
    name: string;
    service_label: string | null;
    status: string;
    created_at: string;
  }[] = [];

  if (capabilities.canManageInquiries) {
    const [totalResult, newResult, latestResult] = await Promise.all([
      supabase.from("inquiries").select("id", { count: "exact", head: true }),
      supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("inquiries").select("id,name,service_label,status,created_at").order("created_at", { ascending: false }).limit(5),
    ]);
    totalInquiries = totalResult.count ?? 0;
    newInquiries = newResult.count ?? 0;
    latestInquiries = latestResult.data ?? [];
  }

  const contentStats = Object.fromEntries(
    contentDefinitions.map(({ key }) => [key, { total: 0, published: 0 }]),
  ) as Record<ContentOverviewKey, { total: number; published: number }>;
  let packagesAvailable = true;
  let collectionsAvailable = true;

  if (capabilities.canManageContent) {
    const overviewResults = await Promise.all(contentDefinitions.map(async ({ key, table }) => {
      const [totalResult, publishedResult] = await Promise.all([
        supabase.from(table).select("id", { count: "exact", head: true }),
        supabase.from(table).select("id", { count: "exact", head: true }).eq("state", "published"),
      ]);
      return {
        key,
        total: totalResult.count ?? 0,
        published: publishedResult.count ?? 0,
        error: totalResult.error ?? publishedResult.error,
      };
    }));
    for (const overview of overviewResults) {
      if (overview.key === "packages" && isMissingContentTable(overview.error?.code)) {
        packagesAvailable = false;
      } else if (overview.key === "collections" && isMissingContentTable(overview.error?.code)) {
        collectionsAvailable = false;
      } else if (overview.error) {
        throw overview.error;
      } else {
        contentStats[overview.key] = {
          total: overview.total,
          published: overview.published,
        };
      }
    }
  }

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard-hero" aria-labelledby="admin-home-title">
        <div>
          <span className="admin-badge">{profile ? t(`roles.${profile.role}`) : t("home.placeholder")}</span>
          <h1 id="admin-home-title">{t("home.title")}</h1>
          <p>{t("home.welcome", { name })}</p>
          {profile ? <p className="admin-muted">{t(`home.roleSummary.${roleSummaryKey(capabilities)}`)}</p> : null}
        </div>
        <div className="admin-hero-actions">
          <Link className="btn btn-primary btn-sm" href="/">{t("nav.viewSite")}</Link>
          {capabilities.canManageContent ? <Link className="btn btn-ghost btn-sm" href="/admin/content">{t("overview.actions.manageContent")}</Link> : null}
        </div>
      </section>

      {capabilities.canManageContent ? (
        <section className="admin-dashboard-section" aria-labelledby="quick-actions-title">
          <div className="admin-section-heading">
            <div><span className="admin-kicker">{t("overview.stats.quickActions")}</span><h2 id="quick-actions-title">{t("overview.actions.createTitle")}</h2></div>
          </div>
          <div className="admin-quick-grid">
            {contentDefinitions.map((definition) => (
              <Link className="admin-quick-action" href={definition.newHref} key={definition.key}>
                <span aria-hidden="true">＋</span>
                <strong>{t(`overview.actions.${definition.key}`)}</strong>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {capabilities.canManageInquiries ? (
        <div className="admin-kpi-grid">
          <Link className="admin-kpi-card" href="/admin/inquiries">
            <span>{t("overview.stats.totalInquiries")}</span><strong>{totalInquiries}</strong>
          </Link>
          <Link className="admin-kpi-card is-accent" href="/admin/inquiries">
            <span>{t("overview.stats.newInquiries")}</span><strong>{newInquiries}</strong>
          </Link>
        </div>
      ) : null}

      {capabilities.canManageContent ? (
        <section className="admin-dashboard-section" aria-labelledby="content-overview-title">
          <div className="admin-section-heading">
            <div><span className="admin-kicker">{t("nav.content")}</span><h2 id="content-overview-title">{t("overview.contentTitle")}</h2></div>
            <Link className="admin-link" href="/admin/content">{t("overview.actions.manageContent")} →</Link>
          </div>
          <div className="admin-content-overview-grid">
            {contentDefinitions.map((definition) => {
              const stats = contentStats[definition.key];
              const isPending =
                (definition.key === "packages" && !packagesAvailable) ||
                (definition.key === "collections" && !collectionsAvailable);
              return (
                <Link className="admin-content-overview-card" href={definition.href} key={definition.key}>
                  <div className="admin-content-card-head"><h3>{t(`overview.stats.${definition.key}`)}</h3><span>→</span></div>
                  {isPending ? <p className="admin-migration-note">{t(definition.key === "collections" ? "overview.collectionsPending" : "overview.packagesPending")}</p> : (
                    <div className="admin-content-numbers">
                      <span><strong>{stats.total}</strong><small>{t("overview.stats.total")}</small></span>
                      <span><strong>{stats.published}</strong><small>{t("overview.stats.published")}</small></span>
                      <span><strong>{stats.total - stats.published}</strong><small>{t("overview.stats.draft")}</small></span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {capabilities.canManageInquiries ? (
        <section className="admin-dashboard-section" aria-labelledby="latest-inquiries-title">
          <div className="admin-section-heading">
            <div><span className="admin-kicker">{t("overview.inquiriesTitle")}</span><h2 id="latest-inquiries-title">{t("overview.stats.latestInquiries")}</h2></div>
            <Link className="admin-link" href="/admin/inquiries">{t("overview.actions.viewInquiries")} →</Link>
          </div>
          {latestInquiries.length ? (
            <div className="content-table-wrap"><table className="content-table admin-inquiry-table">
              <thead><tr><th>{t("overview.table.name")}</th><th>{t("overview.table.service")}</th><th>{t("overview.table.status")}</th><th>{t("overview.table.date")}</th><th>{t("overview.table.view")}</th></tr></thead>
              <tbody>{latestInquiries.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td><strong>{inquiry.name}</strong></td><td>{inquiry.service_label || "—"}</td>
                  <td><span className={`admin-badge${inquiry.status === "new" ? " is-new" : ""}`}>{inquiry.status}</span></td>
                  <td>{new Date(inquiry.created_at).toLocaleDateString(locale)}</td>
                  <td><Link className="admin-link" href="/admin/inquiries">{t("overview.table.view")}</Link></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="admin-muted">{t("overview.stats.empty")}</p>}
        </section>
      ) : null}
    </div>
  );
}

function isMissingContentTable(errorCode: string | undefined) {
  return errorCode === "42P01" || errorCode === "PGRST205";
}
