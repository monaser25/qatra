"use client";

import { useActionState, startTransition, useEffect, useRef, useState } from "react";

import {
  deleteProjectMedia,
  reorderProjectMedia,
  setProjectMediaCover,
  updateProjectMediaMeta,
  uploadProjectMedia,
  type MediaActionState,
  type ProjectMediaRow,
} from "@/lib/content/media-actions";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type MediaItem = Pick<
  ProjectMediaRow,
  | "id"
  | "type"
  | "storage_path"
  | "alt_en"
  | "alt_ar"
  | "caption_en"
  | "caption_ar"
  | "is_cover"
  | "sort_order"
  | "mime_type"
  | "size_bytes"
> & { publicUrl: string };

type Props = {
  projectId: string;
  initialMedia: MediaItem[];
  locale: "en" | "ar";
};

// ---------------------------------------------------------------------------
// Initial state helper
// ---------------------------------------------------------------------------

const idleState: MediaActionState = { status: "idle", message: null };

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ProjectMediaManager({ projectId, initialMedia, locale }: Props) {
  const [media, setMedia] = useState<MediaItem[]>(
    [...initialMedia].sort((a, b) => a.sort_order - b.sort_order),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Bound upload action
  const uploadAction = uploadProjectMedia.bind(null, projectId);
  const [uploadState, formAction, uploadPending] = useActionState(
    uploadAction,
    idleState,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset the file input after a successful upload.
  useEffect(() => {
    if (uploadState.status === "success" && fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [uploadState.status, uploadState.message]);

  return (
    <div className="content-stack">
      {/* ── Upload form ─────────────────────────────────────────────── */}
      <section className="admin-card content-stack">
        <h2 style={{ fontSize: "1.1rem", margin: 0 }}>Upload Media</h2>
        <p className="admin-muted" style={{ margin: 0, fontSize: ".88rem" }}>
          Accepted: PNG, JPEG, WebP, MP4 · Max 50 MB
        </p>
        <form action={formAction} style={{ display: "grid", gap: "12px" }}>
          <div className="admin-field">
            <label htmlFor="media-file-input">File</label>
            <input
              id="media-file-input"
              ref={fileInputRef}
              name="file"
              type="file"
              accept="image/png,image/jpeg,image/webp,video/mp4"
              required
              disabled={uploadPending}
            />
          </div>
          {uploadState.message && (
            <p
              className={uploadState.status === "error" ? "admin-alert" : "admin-success"}
              role="alert"
            >
              {uploadState.message}
            </p>
          )}
          <div className="admin-form-row">
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={uploadPending}
            >
              {uploadPending ? "Uploading…" : "Upload"}
            </button>
          </div>
        </form>
      </section>

      {/* ── Media grid ──────────────────────────────────────────────── */}
      {media.length === 0 ? (
        <p className="admin-muted">No media yet. Upload a file above.</p>
      ) : (
        <section className="admin-card content-stack">
          <h2 style={{ fontSize: "1.1rem", margin: 0 }}>Media ({media.length})</h2>
          <p className="admin-muted" style={{ margin: 0, fontSize: ".88rem" }}>
            Use the ↑ ↓ buttons to reorder. Click &ldquo;Set Cover&rdquo; to
            choose the project cover image.
          </p>
          <div style={{ display: "grid", gap: "16px" }}>
            {media.map((item, idx) => (
              <MediaCard
                key={item.id}
                item={item}
                idx={idx}
                total={media.length}
                locale={locale}
                isEditing={editingId === item.id}
                isPendingDelete={pendingDeleteId === item.id}
                onStartEdit={() => setEditingId(item.id)}
                onCancelEdit={() => setEditingId(null)}
                onMoveUp={() => {
                  if (idx === 0) return;
                  const next = [...media];
                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                  const reordered = next.map((m, i) => ({ ...m, sort_order: i }));
                  setMedia(reordered);
                  startTransition(async () => {
                    await reorderProjectMedia(projectId, reordered.map((m) => m.id));
                  });
                }}
                onMoveDown={() => {
                  if (idx === media.length - 1) return;
                  const next = [...media];
                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                  const reordered = next.map((m, i) => ({ ...m, sort_order: i }));
                  setMedia(reordered);
                  startTransition(async () => {
                    await reorderProjectMedia(projectId, reordered.map((m) => m.id));
                  });
                }}
                onCoverSet={() => {
                  startTransition(async () => {
                    const result = await setProjectMediaCover(projectId, item.id);
                    if (result.status !== "error") {
                      setMedia((prev) =>
                        prev.map((m) => ({ ...m, is_cover: m.id === item.id })),
                      );
                    }
                  });
                }}
                onMetaUpdated={(updated) => {
                  setMedia((prev) =>
                    prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)),
                  );
                  setEditingId(null);
                }}
                onDeleteStart={() => setPendingDeleteId(item.id)}
                onDeleteCancel={() => setPendingDeleteId(null)}
                onDeleted={() => {
                  setMedia((prev) => prev.filter((m) => m.id !== item.id));
                  setPendingDeleteId(null);
                }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Individual card
// ---------------------------------------------------------------------------

type CardProps = {
  item: MediaItem;
  idx: number;
  total: number;
  locale: "en" | "ar";
  isEditing: boolean;
  isPendingDelete: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onCoverSet: () => void;
  onMetaUpdated: (updated: Partial<MediaItem> & { id: string }) => void;
  onDeleteStart: () => void;
  onDeleteCancel: () => void;
  onDeleted: () => void;
};

function MediaCard({
  item,
  idx,
  total,
  locale,
  isEditing,
  isPendingDelete,
  onStartEdit,
  onCancelEdit,
  onMoveUp,
  onMoveDown,
  onCoverSet,
  onMetaUpdated,
  onDeleteStart,
  onDeleteCancel,
  onDeleted,
}: CardProps) {
  return (
    <div
      style={{
        border: `1.5px solid ${item.is_cover ? "var(--orange)" : "var(--line)"}`,
        borderRadius: "var(--r-sm)",
        padding: "14px",
        display: "grid",
        gap: "12px",
      }}
    >
      {/* Thumbnail row */}
      <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", flexWrap: "wrap" }}>
        {/* Preview */}
        <div style={{ flexShrink: 0 }}>
          {item.type === "video" ? (
            <video
              src={item.publicUrl}
              style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "var(--r-sm)", background: "#000" }}
              muted
              preload="none"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.publicUrl}
              alt={locale === "ar" ? (item.alt_ar ?? item.alt_en ?? "") : (item.alt_en ?? "")}
              style={{ width: "120px", height: "80px", objectFit: "cover", borderRadius: "var(--r-sm)", background: "var(--off)" }}
            />
          )}
        </div>

        {/* Meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span className="admin-badge" style={{ fontSize: ".75rem", padding: "3px 8px" }}>
              {item.type}
            </span>
            {item.is_cover && (
              <span
                className="admin-badge"
                style={{ background: "var(--orange)", color: "#fff", fontSize: ".75rem", padding: "3px 8px" }}
              >
                Cover
              </span>
            )}
            <span style={{ color: "var(--slate-2)", fontSize: ".8rem" }}>
              {formatBytes(item.size_bytes)} · #{idx + 1}
            </span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: ".85rem", color: "var(--slate)", wordBreak: "break-word" }}>
            {item.alt_en || item.alt_ar || <em style={{ color: "var(--slate-2)" }}>No alt text</em>}
          </p>
        </div>

        {/* Order controls */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onMoveUp}
            disabled={idx === 0}
            aria-label="Move up"
            title="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onMoveDown}
            disabled={idx === total - 1}
            aria-label="Move down"
            title="Move down"
          >
            ↓
          </button>
        </div>
      </div>

      {/* Action row */}
      {!isPendingDelete && !isEditing && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onStartEdit}
          >
            Edit alt/caption
          </button>
          {!item.is_cover && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onCoverSet}
            >
              Set Cover
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: "#a33424", marginLeft: "auto" }}
            onClick={onDeleteStart}
          >
            Delete
          </button>
        </div>
      )}

      {/* Edit meta form */}
      {isEditing && (
        <MetaForm
          item={item}
          onCancel={onCancelEdit}
          onSaved={onMetaUpdated}
        />
      )}

      {/* Delete confirm */}
      {isPendingDelete && (
        <DeleteConfirm
          item={item}
          onCancel={onDeleteCancel}
          onDeleted={onDeleted}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Meta edit form
// ---------------------------------------------------------------------------

function MetaForm({
  item,
  onCancel,
  onSaved,
}: {
  item: MediaItem;
  onCancel: () => void;
  onSaved: (updated: Partial<MediaItem> & { id: string }) => void;
}) {
  const updateAction = updateProjectMediaMeta.bind(null, item.id);
  const [state, formAction, pending] = useActionState(updateAction, idleState);

  // Store the last submitted values so we can pass them back on success.
  const lastValuesRef = useRef<{
    alt_en: string | null;
    alt_ar: string | null;
    caption_en: string | null;
    caption_ar: string | null;
  } | null>(null);

  useEffect(() => {
    if (state.status === "success" && lastValuesRef.current) {
      onSaved({ id: item.id, ...lastValuesRef.current });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, state.message]);

  function handleFormAction(formData: FormData) {
    lastValuesRef.current = {
      alt_en: nullableStr(formData.get("alt_en")),
      alt_ar: nullableStr(formData.get("alt_ar")),
      caption_en: nullableStr(formData.get("caption_en")),
      caption_ar: nullableStr(formData.get("caption_ar")),
    };
    formAction(formData);
  }

  return (
    <form
      action={handleFormAction}
      style={{ display: "grid", gap: "10px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}
    >
      <div className="content-field-grid">
        <div className="admin-field">
          <label htmlFor={`alt_en_${item.id}`}>Alt text (EN)</label>
          <input
            id={`alt_en_${item.id}`}
            name="alt_en"
            type="text"
            defaultValue={item.alt_en ?? ""}
            placeholder="Describe the image in English"
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`alt_ar_${item.id}`}>Alt text (AR)</label>
          <input
            id={`alt_ar_${item.id}`}
            name="alt_ar"
            type="text"
            defaultValue={item.alt_ar ?? ""}
            dir="rtl"
            placeholder="وصف الصورة بالعربية"
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`caption_en_${item.id}`}>Caption (EN)</label>
          <input
            id={`caption_en_${item.id}`}
            name="caption_en"
            type="text"
            defaultValue={item.caption_en ?? ""}
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`caption_ar_${item.id}`}>Caption (AR)</label>
          <input
            id={`caption_ar_${item.id}`}
            name="caption_ar"
            type="text"
            defaultValue={item.caption_ar ?? ""}
            dir="rtl"
          />
        </div>
      </div>
      {state.message && (
        <p className={state.status === "error" ? "admin-alert" : "admin-success"} role="alert">
          {state.message}
        </p>
      )}
      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}


// ---------------------------------------------------------------------------
// Delete confirm
// ---------------------------------------------------------------------------

function DeleteConfirm({
  item,
  onCancel,
  onDeleted,
}: {
  item: MediaItem;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setPending(true);
    setError(null);
    const result = await deleteProjectMedia(item.id);
    setPending(false);
    if (result.status === "error") {
      setError(result.message);
    } else {
      onDeleted();
    }
  }

  return (
    <div
      style={{
        borderTop: "1px solid rgba(210,73,54,.24)",
        paddingTop: "12px",
        display: "grid",
        gap: "8px",
      }}
    >
      <p style={{ color: "#a33424", fontSize: ".9rem", margin: 0 }}>
        Delete this {item.type}? This cannot be undone.
      </p>
      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}
      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: "#a33424", color: "#fff" }}
          onClick={handleDelete}
          disabled={pending}
        >
          {pending ? "Deleting…" : "Yes, Delete"}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

function nullableStr(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
