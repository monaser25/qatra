"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { useEditMode } from "@/components/admin-edit/EditModeProvider";

type AddProjectSlotProps = {
  slot: string;
  reveal?: string;
};

export default function AddProjectSlot({ slot, reveal }: AddProjectSlotProps) {
  const { editMode, canEditContent } = useEditMode();
  const t = useTranslations("Home.portfolio");

  if (!(editMode && canEditContent)) return null;

  const label = t("addProject");
  const hint = t("addProjectHint");

  return (
    <Link
      href="/admin/content/projects/new"
      className={["pf-card", slot, "reveal", "in", reveal, "admin-add-card"]
        .filter(Boolean)
        .join(" ")}
      aria-label={label}
      title={label}
    >
      <div className="pf-media">
        <div className="admin-add-inner">
          <span className="admin-add-plus" aria-hidden="true">＋</span>
          <span className="admin-add-label">{label}</span>
          <span className="admin-add-hint">{hint}</span>
        </div>
      </div>
    </Link>
  );
}
