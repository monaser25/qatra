import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { archiveContentEntity } from "@/lib/content/actions";
import { contentConfigs, type ContentEntity } from "@/lib/content/config";
import type { ContentListRow } from "@/lib/content/queries";

type Props = Readonly<{
  entity: ContentEntity;
  locale: "en" | "ar";
  rows: ContentListRow[];
}>;

export async function ContentTable({ entity, locale, rows }: Props) {
  const t = await getTranslations({ locale, namespace: "Admin" });
  const config = contentConfigs[entity];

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
              <td colSpan={config.hasSlug ? 6 : 5}>{t("content.table.empty")}</td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id}>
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
                    archiveLabel={t("content.common.archive")}
                    editHref={`${config.href}/${row.id}`}
                    editLabel={t("content.common.edit")}
                    entity={entity}
                    id={row.id}
                    locale={locale}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function ContentRowActions({
  archiveLabel,
  editHref,
  editLabel,
  entity,
  id,
  locale,
}: Readonly<{
  archiveLabel: string;
  editHref: string;
  editLabel: string;
  entity: ContentEntity;
  id: string;
  locale: "en" | "ar";
}>) {
  async function archiveAction() {
    "use server";
    await archiveContentEntity(entity, id, locale);
  }

  return (
    <div className="content-row-actions">
      <Link className="btn btn-ghost btn-sm" href={editHref}>
        {editLabel}
      </Link>
      <form action={archiveAction}>
        <button className="btn btn-ghost btn-sm" type="submit">
          {archiveLabel}
        </button>
      </form>
    </div>
  );
}

function formatDate(dateValue: string, locale: "en" | "ar") {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}
