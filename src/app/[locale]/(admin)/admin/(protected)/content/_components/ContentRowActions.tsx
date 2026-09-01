"use client";

import { useState, useTransition } from "react";

import { Link } from "@/i18n/navigation";
import {
  archiveContentEntity,
  deleteContentEntity,
  restoreContentEntity,
} from "@/lib/content/actions";
import type { ContentEntity } from "@/lib/content/config";

type Labels = Readonly<{
  archive: string;
  restore: string;
  delete: string;
  confirmDelete: string;
  confirm: string;
  cancel: string;
  working: string;
}>;

type Props = Readonly<{
  canDelete: boolean;
  primaryActionLabel: string;
  primaryActionHref: string;
  entity: ContentEntity;
  id: string;
  isArchived: boolean;
  labels: Labels;
  locale: "en" | "ar";
  title: string;
}>;

export function ContentRowActions({
  canDelete,
  primaryActionLabel,
  primaryActionHref,
  entity,
  id,
  isArchived,
  labels,
  locale,
  title,
}: Props) {
  const [isPending, startTransition] = useTransition();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (action: () => Promise<{ status?: string; error?: string } | void>) => {
    setError(null);
    startTransition(async () => {
      const result = await action();
      // A successful archive/restore/delete redirects, so nothing is returned.
      if (result && typeof result === "object" && "error" in result && result.error) {
        setError(result.error);
      }
    });
  };

  // Two-step delete: the destructive control is never the first click.
  if (isConfirmingDelete) {
    return (
      <div className="content-row-actions is-confirming" role="group">
        <span className="content-row-confirm-text">{labels.confirmDelete}</span>
        <button
          className="btn btn-ghost btn-sm"
          disabled={isPending}
          onClick={() => setIsConfirmingDelete(false)}
          type="button"
        >
          {labels.cancel}
        </button>
        <button
          className="btn btn-sm content-row-danger"
          disabled={isPending}
          onClick={() => {
            const formData = new FormData();
            formData.set("confirmDelete", "DELETE");
            run(() => deleteContentEntity(entity, id, locale, formData));
          }}
          type="button"
        >
          {isPending ? labels.working : labels.confirm}
        </button>
      </div>
    );
  }

  return (
    <div className="content-row-actions">
      <Link className="btn btn-ghost btn-sm" href={primaryActionHref}>
        {primaryActionLabel}
      </Link>

      {isArchived ? (
        <button
          className="btn btn-ghost btn-sm"
          disabled={isPending}
          onClick={() => run(() => restoreContentEntity(entity, id, locale))}
          type="button"
        >
          {isPending ? labels.working : labels.restore}
        </button>
      ) : (
        <button
          className="btn btn-ghost btn-sm"
          disabled={isPending}
          onClick={() => run(() => archiveContentEntity(entity, id, locale))}
          type="button"
        >
          {isPending ? labels.working : labels.archive}
        </button>
      )}

      {canDelete ? (
        <button
          className="btn btn-ghost btn-sm content-row-danger-ghost"
          aria-label={`${labels.delete} — ${title}`}
          disabled={isPending}
          onClick={() => setIsConfirmingDelete(true)}
          type="button"
        >
          {labels.delete}
        </button>
      ) : null}

      {error ? (
        <span className="content-row-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
