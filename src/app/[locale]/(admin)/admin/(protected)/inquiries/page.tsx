import { Fragment } from "react";

import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import { InquiryStatusSelect } from "./_components/InquiryStatusSelect";
import { InquiryFileLink } from "./_components/InquiryFileLink";
import { ExportInquiriesButton } from "./_components/ExportInquiriesButton";

export const dynamic = "force-dynamic";

type Locale = (typeof routing.locales)[number];
type InquiryStatus = Database["public"]["Enums"]["inquiry_status"];
type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

type StatusLabels = Record<InquiryStatus, string>;

const STATUS_BADGE_COLORS: Record<InquiryStatus, { bg: string; color: string }> = {
  new: { bg: "rgba(0,102,204,.1)", color: "#0066cc" },
  replied: { bg: "rgba(28,132,84,.1)", color: "#1c8454" },
  qualified: { bg: "rgba(140,90,200,.1)", color: "#6c3fc5" },
  "in-progress": { bg: "rgba(230,160,20,.12)", color: "#a0720a" },
  rejected: { bg: "rgba(210,73,54,.1)", color: "#a33424" },
  converted: { bg: "rgba(28,132,84,.14)", color: "#136038" },
};

function StatusBadge({ status, label }: { status: InquiryStatus; label: string }) {
  const { bg, color } = STATUS_BADGE_COLORS[status] ?? {
    bg: "rgba(80,92,111,.1)",
    color: "var(--slate-2)",
  };
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        borderRadius: "var(--r-pill)",
        background: bg,
        color,
        fontSize: ".78rem",
        fontWeight: 800,
        padding: "4px 10px",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

export default async function AdminInquiriesPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  // ── Gate: canManageInquiries (admin + sales) ────────────────────────────
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageInquiries) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale });

  // ── Fetch inquiries (RLS-scoped; staff roles can SELECT) ─────────────────
  const supabase = await createClient();
  const { data: inquiries, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  const rows: InquiryRow[] = inquiries ?? [];

  // Group files by inquiry_id
  const filesGroupedByInquiryId: Record<
    string,
    Array<{ id: string; original_filename: string; mime_type: string; size_bytes: number }>
  > = {};

  if (rows.length > 0) {
    const inquiryIds = rows.map((r) => r.id);
    const { data: filesData } = await supabase
      .from("inquiry_files")
      .select("id, inquiry_id, original_filename, mime_type, size_bytes")
      .in("inquiry_id", inquiryIds);

    if (filesData) {
      for (const file of filesData) {
        if (!filesGroupedByInquiryId[file.inquiry_id]) {
          filesGroupedByInquiryId[file.inquiry_id] = [];
        }
        filesGroupedByInquiryId[file.inquiry_id].push({
          id: file.id,
          original_filename: file.original_filename,
          mime_type: file.mime_type,
          size_bytes: file.size_bytes,
        });
      }
    }
  }

  const statusLabels: StatusLabels = {
    new: t("Admin.inquiries.status.new"),
    replied: t("Admin.inquiries.status.replied"),
    qualified: t("Admin.inquiries.status.qualified"),
    "in-progress": t("Admin.inquiries.status.inProgress"),
    rejected: t("Admin.inquiries.status.rejected"),
    converted: t("Admin.inquiries.status.converted"),
  };

  return (
    <section className="admin-card content-stack" aria-labelledby="admin-inquiries-title">
      {/* Header */}
      <div className="content-toolbar">
        <div>
          <span className="admin-badge">{t("Admin.nav.inquiries")}</span>
          <h1 id="admin-inquiries-title" style={{ margin: "10px 0 4px" }}>
            {t("Admin.sections.inquiries.title")}
          </h1>
          <p className="admin-muted" style={{ margin: 0 }}>
            {rows.length > 0
              ? t("Admin.inquiries.countLabel", { count: rows.length })
              : t("Admin.inquiries.empty")}
          </p>
        </div>
        <ExportInquiriesButton />
      </div>

      {/* DB error state */}
      {error && (
        <div className="admin-alert" role="alert">
          {t("Admin.inquiries.errors.database")}
        </div>
      )}

      {/* Empty state */}
      {!error && rows.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "60px 20px",
            color: "var(--slate-2)",
          }}
        >
          <p style={{ margin: 0, fontSize: "1.05rem" }}>
            {t("Admin.inquiries.empty")}
          </p>
        </div>
      )}

      {/* Table */}
      {rows.length > 0 && (
        <div className="content-table-wrap">
          <table className="content-table" style={{ minWidth: "900px" }}>
            <thead>
              <tr>
                <th>{t("Admin.inquiries.table.status")}</th>
                <th>{t("Admin.inquiries.table.name")}</th>
                <th>{t("Admin.inquiries.table.company")}</th>
                <th>{t("Admin.inquiries.table.email")}</th>
                <th>{t("Admin.inquiries.table.service")}</th>
                <th>{t("Admin.inquiries.table.budget")}</th>
                <th>{t("Admin.inquiries.table.timeline")}</th>
                <th>{t("Admin.inquiries.table.received")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((inquiry) => (
                <Fragment key={inquiry.id}>
                  {/* Main row */}
                  <tr
                    key={inquiry.id}
                    style={{ borderBottom: "none" }}
                  >
                    {/* Status badge */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      <StatusBadge
                        status={inquiry.status}
                        label={statusLabels[inquiry.status]}
                      />
                    </td>
                    <td>
                      <strong>{inquiry.name}</strong>
                    </td>
                    <td style={{ color: "var(--slate-2)" }}>
                      {inquiry.company || "—"}
                    </td>
                    <td>
                      <a
                        href={`mailto:${inquiry.email}`}
                        style={{ color: "var(--orange-text)" }}
                      >
                        {inquiry.email}
                      </a>
                    </td>
                    <td style={{ color: "var(--slate)" }}>
                      {inquiry.service_label || "—"}
                    </td>
                    <td style={{ color: "var(--slate)" }}>
                      {inquiry.budget_range || "—"}
                    </td>
                    <td style={{ color: "var(--slate)" }}>
                      {inquiry.timeline || "—"}
                    </td>
                    <td
                      style={{
                        color: "var(--slate-2)",
                        fontSize: ".82rem",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {new Date(inquiry.created_at).toLocaleDateString(locale, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>

                  {/* Detail row (always visible) */}
                  <tr key={`${inquiry.id}-detail`}>
                    <td
                      colSpan={8}
                      style={{
                        background: "var(--off)",
                        padding: "12px 20px 20px",
                        borderBottom: "2px solid var(--line)",
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gap: "12px",
                          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                          fontSize: ".875rem",
                        }}
                      >
                        {/* Message */}
                        <div style={{ gridColumn: "1 / -1" }}>
                          <strong style={{ color: "var(--ink)", display: "block", marginBottom: "4px" }}>
                            {t("Admin.inquiries.detail.message")}
                          </strong>
                          <p style={{ margin: 0, color: "var(--slate)", lineHeight: 1.6 }}>
                            {inquiry.message}
                          </p>
                        </div>

                        {/* Phone */}
                        {inquiry.phone && (
                          <div>
                            <strong style={{ color: "var(--ink)", display: "block", marginBottom: "4px" }}>
                              {t("Admin.inquiries.detail.phone")}
                            </strong>
                            <a href={`tel:${inquiry.phone}`} style={{ color: "var(--orange-text)" }}>
                              {inquiry.phone}
                            </a>
                          </div>
                        )}

                        {/* Reference links */}
                        {inquiry.reference_links && inquiry.reference_links.length > 0 && (
                          <div>
                            <strong style={{ color: "var(--ink)", display: "block", marginBottom: "4px" }}>
                              {t("Admin.inquiries.detail.referenceLinks")}
                            </strong>
                            {inquiry.reference_links.map((link, i) => (
                              <a
                                key={i}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: "var(--orange-text)", display: "block", fontSize: ".82rem" }}
                              >
                                {link}
                              </a>
                            ))}
                          </div>
                        )}

                        {/* Source info */}
                        {(inquiry.utm_source || inquiry.lead_source || inquiry.referrer) && (
                          <div>
                            <strong style={{ color: "var(--ink)", display: "block", marginBottom: "4px" }}>
                              {t("Admin.inquiries.detail.source")}
                            </strong>
                            <ul style={{ margin: 0, paddingInlineStart: "16px", color: "var(--slate)", lineHeight: 1.7, fontSize: ".82rem" }}>
                              {inquiry.lead_source && <li>{t("Admin.inquiries.detail.leadSource")}: {inquiry.lead_source}</li>}
                              {inquiry.utm_source && <li>utm_source: {inquiry.utm_source}</li>}
                              {inquiry.utm_medium && <li>utm_medium: {inquiry.utm_medium}</li>}
                              {inquiry.utm_campaign && <li>utm_campaign: {inquiry.utm_campaign}</li>}
                              {inquiry.referrer && <li>{t("Admin.inquiries.detail.referrer")}: {inquiry.referrer}</li>}
                            </ul>
                          </div>
                        )}

                        {/* Attachments Section */}
                        <div style={{ gridColumn: "1 / -1", marginTop: "12px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
                          <strong style={{ color: "var(--ink)", display: "block", marginBottom: "6px" }}>
                            {t("Admin.inquiries.detail.attachments")}
                          </strong>
                          {(() => {
                            const files = filesGroupedByInquiryId[inquiry.id] || [];
                            if (files.length === 0) {
                              return <span style={{ color: "var(--slate-2)", fontSize: ".875rem" }}>{t("Admin.inquiries.detail.noAttachments")}</span>;
                            }
                            return (
                              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                {files.map((file) => (
                                  <InquiryFileLink key={file.id} file={file} />
                                ))}
                              </div>
                            );
                          })()}
                        </div>

                        {/* Status update control */}
                        <div style={{ gridColumn: "1 / -1", marginTop: "12px" }}>
                          <strong style={{ color: "var(--ink)", display: "block", marginBottom: "6px", fontSize: ".82rem" }}>
                            {t("Admin.inquiries.detail.updateStatus")}
                          </strong>
                          <InquiryStatusSelect
                            inquiryId={inquiry.id}
                            currentStatus={inquiry.status}
                            labels={statusLabels}
                            updateLabel={t("Admin.inquiries.detail.updateStatus")}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
