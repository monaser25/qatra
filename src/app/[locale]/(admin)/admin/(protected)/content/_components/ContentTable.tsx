import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { contentConfigs, type ContentEntity } from "@/lib/content/config";
import type { ContentListRow } from "@/lib/content/queries";

import { ContentRowActions } from "./ContentRowActions";

type Props = Readonly<{
  entity: ContentEntity;
  locale: "en" | "ar";
  rows: ContentListRow[];
}>;

export async function ContentTable({ entity, locale, rows }: Props) {
  const t = await getTranslations({ locale, namespace: "Admin" });
  const config = contentConfigs[entity];
  const { capabilities } = await getCurrentProfileWithCapabilities();
  const rowLabels = {
    archive: t("content.common.archive"),
    restore: t("content.common.restore"),
    delete: t("content.common.deleteRow"),
    confirmDelete: t("content.common.confirmDeleteRow"),
    confirm: t("content.common.confirmDeleteYes"),
    cancel: t("content.common.cancel"),
    working: t("content.common.working"),
  };

  return (
    <div className="content-table-wrap">
      <table className="content-table">
        <thead>
          <tr>
            <th>{t("content.table.title")}</th>
            <th>{t("content.table.state")}</th>
            {config.hasSlug && <th>{t("content.table.slug")}</th>}
            <th>{t("content.table.sortOrder")}</th>
            <th>{t("content.table.updatedAt")}</th>
            <th>{t("content.table.actions")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={config.hasSlug ? 6 : 5}>
                <div className="content-table-empty">
                  <p>{t("content.table.empty")}</p>
                  <Link className="btn btn-primary btn-sm" href={`${config.href}/new`}>
                    {t("content.common.new")}
                  </Link>
                </div>
              </td>
            </tr>
          ) : (
            rows.map((row) => {
              const isWizardDraft =
                (entity === "projects" || entity === "collections") &&
                row.state === "draft";

              return (
                <tr key={row.id} className={row.state === "archived" ? "is-archived" : undefined}>
                  <td>
                    <strong>{row.title}</strong>
                  </td>
                  <td>
                    <span className={`admin-badge content-state-${row.state}`}>
                      {t(`content.state.${row.state}`)}
                    </span>
                  </td>
                  {config.hasSlug && <td>{row.slug}</td>}
                  <td>{row.sortOrder ?? "—"}</td>
                  <td>{formatDate(row.updatedAt, locale)}</td>
                  <td>
                    <ContentRowActions
                      canDelete={capabilities.isAdmin}
                      primaryActionHref={
                        isWizardDraft
                          ? `${config.href}/${row.id}/wizard`
                          : `${config.href}/${row.id}`
                      }
                      primaryActionLabel={
                        isWizardDraft
                          ? t("content.common.continue")
                          : t("content.common.edit")
                      }
                      entity={entity}
                      id={row.id}
                      isArchived={row.state === "archived"}
                      labels={rowLabels}
                      locale={locale}
                      title={row.title}
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function formatDate(dateValue: string, locale: "en" | "ar") {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}
