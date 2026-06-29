import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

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
  const supabase = await createClient();

  // Inquiry Stats
  let totalInquiries = 0;
  let newInquiries = 0;
  let latestInquiries: { id: string, name: string, service_label: string | null, status: string, created_at: string }[] = [];

  if (capabilities.canManageInquiries) {
    const [{ count: total }, { count: newCount }, { data: latest }] = await Promise.all([
      supabase.from("inquiries").select("*", { count: "exact", head: true }),
      supabase.from("inquiries").select("*", { count: "exact", head: true }).eq("status", "new"),
      supabase.from("inquiries").select("id,name,service_label,status,created_at").order("created_at", { ascending: false }).limit(5)
    ]);
    totalInquiries = total || 0;
    newInquiries = newCount || 0;
    latestInquiries = latest || [];
  }

  // Content Counts
  const contentStats = {
    projects: { total: 0, published: 0 },
    services: { total: 0, published: 0 },
    blogPosts: { total: 0, published: 0 },
    testimonials: { total: 0, published: 0 }
  };

  if (capabilities.canManageContent) {
    const tables = [
      { key: "projects", table: "projects" },
      { key: "services", table: "services" },
      { key: "blogPosts", table: "blog_posts" },
      { key: "testimonials", table: "testimonials" }
    ] as const;

    await Promise.all(
      tables.map(async ({ key, table }) => {
        const [{ count: total }, { count: published }] = await Promise.all([
          supabase.from(table).select("*", { count: "exact", head: true }),
          supabase.from(table).select("*", { count: "exact", head: true }).eq("state", "published")
        ]);
        contentStats[key].total = total || 0;
        contentStats[key].published = published || 0;
      })
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <section className="admin-card" aria-labelledby="admin-home-title">
        <span className="admin-badge">
          {profile ? t(`roles.${profile.role}`) : t("home.placeholder")}
        </span>
        <h1 id="admin-home-title">{t("home.title")}</h1>
        <p>{t("home.welcome", { name })}</p>
        {profile && (
          <p className="admin-muted" style={{ marginBottom: "1.5rem" }}>
            {t(`home.roleSummary.${roleSummaryKey(capabilities)}`)}
          </p>
        )}
        
        {/* Quick Actions */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "1rem" }}>
          {capabilities.canManageContent && (
            <>
              <Link href="/admin/content/projects/new" className="btn btn-primary btn-sm">
                {t("overview.actions.newProject")}
              </Link>
              <Link href="/admin/content/blog/new" className="btn btn-ghost btn-sm">
                {t("overview.actions.newPost")}
              </Link>
            </>
          )}
          {capabilities.canManageInquiries && (
            <Link href="/admin/inquiries" className="btn btn-ghost btn-sm">
              {t("overview.actions.viewInquiries")}
            </Link>
          )}
          {capabilities.isAdmin && (
            <Link href="/admin/settings" className="btn btn-ghost btn-sm">
              {t("overview.actions.editSettings")}
            </Link>
          )}
        </div>
      </section>

      {capabilities.canManageInquiries && (
        <section className="admin-card">
          <h2>{t("overview.inquiriesTitle")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", margin: "1.5rem 0" }}>
            <div style={{ padding: "1.5rem", background: "var(--off)", borderRadius: "var(--r)", border: "1px solid var(--line)" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--ink)", lineHeight: 1 }}>{totalInquiries}</div>
              <div style={{ fontSize: "0.9rem", color: "var(--slate)", marginTop: "0.5rem" }}>{t("overview.stats.totalInquiries")}</div>
            </div>
            <div style={{ padding: "1.5rem", background: "var(--orange-soft)", borderRadius: "var(--r)", border: "1px solid var(--orange)" }}>
              <div style={{ fontSize: "2.5rem", fontWeight: 800, color: "var(--orange-d)", lineHeight: 1 }}>{newInquiries}</div>
              <div style={{ fontSize: "0.9rem", color: "var(--orange-d)", marginTop: "0.5rem", fontWeight: 600 }}>{t("overview.stats.newInquiries")}</div>
            </div>
          </div>

          <h3 style={{ marginTop: "2rem", marginBottom: "1rem" }}>{t("overview.stats.latestInquiries")}</h3>
          {latestInquiries.length > 0 ? (
            <div className="content-table" style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", textAlign: "start", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--line-2)", color: "var(--slate-2)", fontSize: "0.85rem" }}>
                    <th style={{ padding: "12px 16px", fontWeight: 600 }}>{t("overview.table.name")}</th>
                    <th style={{ padding: "12px 16px", fontWeight: 600 }}>{t("overview.table.service")}</th>
                    <th style={{ padding: "12px 16px", fontWeight: 600 }}>{t("overview.table.status")}</th>
                    <th style={{ padding: "12px 16px", fontWeight: 600 }}>{t("overview.table.date")}</th>
                    <th style={{ padding: "12px 16px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {latestInquiries.map(inq => (
                    <tr key={inq.id} style={{ borderBottom: "1px solid var(--line)", transition: "background 0.2s" }}>
                      <td style={{ padding: "16px", fontWeight: 600, color: "var(--ink)" }}>{inq.name}</td>
                      <td style={{ padding: "16px", color: "var(--slate)" }}>{inq.service_label}</td>
                      <td style={{ padding: "16px" }}>
                        <span className="admin-badge" style={{ background: inq.status === 'new' ? 'var(--orange-soft)' : 'var(--off)', color: inq.status === 'new' ? 'var(--orange-d)' : 'var(--slate)' }}>
                          {inq.status}
                        </span>
                      </td>
                      <td style={{ padding: "16px", color: "var(--slate)", fontSize: "0.9rem" }}>
                        {new Date(inq.created_at).toLocaleDateString(locale)}
                      </td>
                      <td style={{ padding: "16px", textAlign: "end" }}>
                        <Link href="/admin/inquiries" className="btn btn-ghost btn-sm" style={{ padding: "6px 12px", fontSize: "0.8rem" }}>
                          {t("overview.table.view")}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="admin-muted">{t("overview.stats.empty")}</p>
          )}
        </section>
      )}

      {capabilities.canManageContent && (
        <section className="admin-card">
          <h2>{t("overview.contentTitle")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem", marginTop: "1.5rem" }}>
            {[
              { key: "projects", label: t("overview.stats.projects"), stats: contentStats.projects },
              { key: "services", label: t("overview.stats.services"), stats: contentStats.services },
              { key: "blogPosts", label: t("overview.stats.blogPosts"), stats: contentStats.blogPosts },
              { key: "testimonials", label: t("overview.stats.testimonials"), stats: contentStats.testimonials },
            ].map(item => (
              <div key={item.key} style={{ padding: "1.5rem", background: "var(--white)", borderRadius: "var(--r)", border: "1px solid var(--line)" }}>
                <div style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--ink)", marginBottom: "1rem" }}>{item.label}</div>
                <div style={{ display: "flex", gap: "1.5rem" }}>
                  <div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--navy)", lineHeight: 1 }}>{item.stats.total}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--slate)", marginTop: "0.3rem" }}>{t("overview.stats.total")}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--orange-d)", lineHeight: 1 }}>{item.stats.published}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--slate)", marginTop: "0.3rem" }}>{t("overview.stats.published")}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--slate-2)", lineHeight: 1 }}>{item.stats.total - item.stats.published}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--slate)", marginTop: "0.3rem" }}>{t("overview.stats.draft")}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
