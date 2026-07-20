"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { ContentEntity } from "@/lib/content/config";

import { useEditMode } from "./EditModeProvider";

type Props = Readonly<{
  entity: ContentEntity;
  itemId?: string;
  mode?: "section" | "item";
}>;

export function InlineContentTools({ entity, itemId, mode = "section" }: Props) {
  const { editMode, canEditContent } = useEditMode();
  const t = useTranslations("Admin.inlineEdit.content");

  if (!(editMode && canEditContent)) return null;

  const baseHref = `/admin/content/${entity}` as const;
  if (mode === "item" && itemId) {
    return (
      <Link className="inline-content-edit" href={`${baseHref}/${itemId}`}>
        {t("edit")}
      </Link>
    );
  }

  return (
    <div className="inline-content-tools" role="group" aria-label={t("tools")}> 
      <Link className="btn btn-primary btn-sm" href={`${baseHref}/new`}>
        {t("add")}
      </Link>
      <Link className="btn btn-ghost btn-sm" href={baseHref}>
        {t("manage")}
      </Link>
    </div>
  );
}
