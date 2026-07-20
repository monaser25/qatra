"use client";

import { useActionState, startTransition, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import {
  PROJECT_MEDIA_PRESETS,
  dimensionsMatchPreset,
  mediaKindMatchesPreset,
  type MediaDimensions,
  type ProjectMediaPreset,
} from "@/lib/content/media-rules";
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
  | "width"
  | "height"
> & { publicUrl: string };

type Props = {
  projectId: string;
  initialMedia: MediaItem[];
  locale: "en" | "ar";
};

type MediaFileError = Readonly<{
  key: string;
  values?: Readonly<Record<string, string | number>>;
}>;

// ---------------------------------------------------------------------------
// Initial state helper
// ---------------------------------------------------------------------------

const idleState: MediaActionState = { status: "idle", messageKey: null };

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function ProjectMediaManager({ projectId, initialMedia, locale }: Props) {
  const t = useTranslations("Admin.content.media");
  const router = useRouter();
  const [media, setMedia] = useState<MediaItem[]>(
    [...initialMedia].sort((a, b) => a.sort_order - b.sort_order),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<ProjectMediaPreset>("cover");
  const [selectedDimensions, setSelectedDimensions] = useState<MediaDimensions | null>(null);
  const [fileError, setFileError] = useState<MediaFileError | null>(null);
  const [operationState, setOperationState] = useState<MediaActionState>(idleState);

  // Bound upload action
  const uploadAction = uploadProjectMedia.bind(null, projectId);
  const [uploadState, formAction, uploadPending] = useActionState(
    uploadAction,
    idleState,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (uploadState.status === "success" && fileInputRef.current) {
      fileInputRef.current.value = "";
      setSelectedDimensions(null);
      setFileError(null);
      router.refresh();
    }
  }, [router, uploadState]);

  async function inspectSelectedFile(file: File | undefined) {
    setFileError(null);
    setSelectedDimensions(null);
    if (!file) return;

    const mediaKind = file.type === "video/mp4" ? "video" : "image";
    if (!mediaKindMatchesPreset(selectedPreset, mediaKind)) {
      setFileError({ key: "errors.typeMismatch" });
      return;
    }

    const dimensions = await browserMediaDimensions(file, mediaKind);
    if (!dimensions) {
      setFileError({ key: "errors.dimensionsUnreadable" });
      return;
    }

    setSelectedDimensions(dimensions);
    if (!dimensionsMatchPreset(selectedPreset, dimensions)) {
      const requirement = PROJECT_MEDIA_PRESETS[selectedPreset];
      setFileError({
        key: "errors.wrongDimensions",
        values: {
          requiredWidth: requirement.width,
          requiredHeight: requirement.height,
          actualWidth: dimensions.width,
          actualHeight: dimensions.height,
        },
      });
    }
  }

  return (
    <div className="content-stack">
      {/* ── Upload form ─────────────────────────────────────────────── */}
      <section className="admin-card content-stack">
        <h2 style={{ fontSize: "1.1rem", margin: 0 }}>{t("upload.title")}</h2>
        <p className="admin-muted" style={{ margin: 0, fontSize: ".88rem" }}>
          {t("upload.help")}
        </p>
        <form action={formAction} style={{ display: "grid", gap: "12px" }}>
          <div className="admin-field">
            <label htmlFor="media-preset">{t("upload.slotLabel")}</label>
            <select
              id="media-preset"
              name="preset"
              value={selectedPreset}
              onChange={(event) => {
                setSelectedPreset(event.currentTarget.value as ProjectMediaPreset);
                setSelectedDimensions(null);
                setFileError(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              <option value="cover">{t("slots.cover")}</option>
              <option value="square">{t("slots.square")}</option>
              <option value="wide">{t("slots.wide")}</option>
              <option value="video">{t("slots.video")}</option>
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="media-file-input">{t("upload.fileLabel")}</label>
            <input
              id="media-file-input"
              ref={fileInputRef}
              name="file"
              type="file"
              accept="image/png,image/jpeg,image/webp,video/mp4"
              required
              disabled={uploadPending}
              onChange={(event) => {
                void inspectSelectedFile(event.currentTarget.files?.[0]);
              }}
            />
            <small>{t("upload.formats")}</small>
          </div>
          <input name="width" type="hidden" value={selectedDimensions?.width ?? ""} />
          <input name="height" type="hidden" value={selectedDimensions?.height ?? ""} />
          {selectedDimensions && !fileError ? (
            <p className="admin-success" role="status">
              {t("upload.verified", selectedDimensions)}
            </p>
          ) : null}
          {fileError ? (
            <p className="admin-alert" role="alert">
              {t(fileError.key, fileError.values)}
            </p>
          ) : null}
          {uploadState.messageKey && (
            <p
              className={uploadState.status === "error" ? "admin-alert" : "admin-success"}
              role="alert"
            >
              {t(uploadState.messageKey, uploadState.messageValues)}
            </p>
          )}
          <div className="admin-form-row">
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={uploadPending || Boolean(fileError) || !selectedDimensions}
            >
              {uploadPending ? t("upload.uploading") : t("upload.button")}
            </button>
          </div>
        </form>
      </section>

      {/* ── Media grid ──────────────────────────────────────────────── */}
      {media.length === 0 ? (
        <p className="admin-muted">{t("empty")}</p>
      ) : (
        <section className="admin-card content-stack">
          <h2 style={{ fontSize: "1.1rem", margin: 0 }}>
            {t("listTitle", { count: media.length })}
          </h2>
          <p className="admin-muted" style={{ margin: 0, fontSize: ".88rem" }}>
            {t("orderHelp")}
          </p>
          {operationState.messageKey ? (
            <p
              className={operationState.status === "error" ? "admin-alert" : "admin-success"}
              role="status"
            >
              {t(operationState.messageKey, operationState.messageValues)}
            </p>
          ) : null}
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
                  const previous = media;
                  const next = [...media];
                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                  const reordered = next.map((m, i) => ({ ...m, sort_order: i }));
                  setMedia(reordered);
                  startTransition(async () => {
                    const result = await reorderProjectMedia(
                      projectId,
                      reordered.map((mediaItem) => mediaItem.id),
                    );
                    setOperationState(result);
                    if (result.status === "error") setMedia(previous);
                  });
                }}
                onMoveDown={() => {
                  if (idx === media.length - 1) return;
                  const previous = media;
                  const next = [...media];
                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                  const reordered = next.map((m, i) => ({ ...m, sort_order: i }));
                  setMedia(reordered);
                  startTransition(async () => {
                    const result = await reorderProjectMedia(
                      projectId,
                      reordered.map((mediaItem) => mediaItem.id),
                    );
                    setOperationState(result);
                    if (result.status === "error") setMedia(previous);
                  });
                }}
                onCoverSet={() => {
                  startTransition(async () => {
                    const result = await setProjectMediaCover(projectId, item.id);
                    setOperationState(result);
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
  const t = useTranslations("Admin.content.media");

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
              {t(`types.${item.type}`)}
            </span>
            {item.is_cover && (
              <span
                className="admin-badge"
                style={{ background: "var(--orange)", color: "#fff", fontSize: ".75rem", padding: "3px 8px" }}
              >
                {t("coverBadge")}
              </span>
            )}
            <span style={{ color: "var(--slate-2)", fontSize: ".8rem" }}>
              {formatBytes(item.size_bytes)} · {mediaDimensionLabel(item, t("legacySize"))} · #{idx + 1}
            </span>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: ".85rem", color: "var(--slate)", wordBreak: "break-word" }}>
            {item.alt_en || item.alt_ar || <em style={{ color: "var(--slate-2)" }}>{t("noAlt")}</em>}
          </p>
        </div>

        {/* Order controls */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onMoveUp}
            disabled={idx === 0}
            aria-label={t("moveUp")}
            title={t("moveUp")}
          >
            ↑
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onMoveDown}
            disabled={idx === total - 1}
            aria-label={t("moveDown")}
            title={t("moveDown")}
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
            {t("editMeta")}
          </button>
          {!item.is_cover && canUseAsCover(item) && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onCoverSet}
            >
              {t("setCover")}
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ color: "#a33424", marginLeft: "auto" }}
            onClick={onDeleteStart}
          >
            {t("delete.button")}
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
  const t = useTranslations("Admin.content.media");
  const updateAction = updateProjectMediaMeta.bind(null, item.id);
  const [state, formAction, pending] = useActionState(updateAction, idleState);

  const onSavedRef = useRef(onSaved);
  const lastValuesRef = useRef<{
    alt_en: string | null;
    alt_ar: string | null;
    caption_en: string | null;
    caption_ar: string | null;
  } | null>(null);

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  useEffect(() => {
    if (state.status === "success" && lastValuesRef.current) {
      onSavedRef.current({ id: item.id, ...lastValuesRef.current });
    }
  }, [item.id, state]);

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
          <label htmlFor={`alt_en_${item.id}`}>{t("meta.altEn")}</label>
          <input
            id={`alt_en_${item.id}`}
            name="alt_en"
            type="text"
            defaultValue={item.alt_en ?? ""}
            placeholder={t("meta.altEnPlaceholder")}
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`alt_ar_${item.id}`}>{t("meta.altAr")}</label>
          <input
            id={`alt_ar_${item.id}`}
            name="alt_ar"
            type="text"
            defaultValue={item.alt_ar ?? ""}
            dir="rtl"
            placeholder={t("meta.altArPlaceholder")}
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`caption_en_${item.id}`}>{t("meta.captionEn")}</label>
          <input
            id={`caption_en_${item.id}`}
            name="caption_en"
            type="text"
            defaultValue={item.caption_en ?? ""}
          />
        </div>
        <div className="admin-field">
          <label htmlFor={`caption_ar_${item.id}`}>{t("meta.captionAr")}</label>
          <input
            id={`caption_ar_${item.id}`}
            name="caption_ar"
            type="text"
            defaultValue={item.caption_ar ?? ""}
            dir="rtl"
          />
        </div>
      </div>
      {state.messageKey && (
        <p className={state.status === "error" ? "admin-alert" : "admin-success"} role="alert">
          {t(state.messageKey, state.messageValues)}
        </p>
      )}
      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={pending}>
          {t("cancel")}
        </button>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? t("saving") : t("save")}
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
  const t = useTranslations("Admin.content.media");
  const [pending, setPending] = useState(false);
  const [deleteError, setDeleteError] = useState<MediaActionState | null>(null);

  async function handleDelete() {
    setPending(true);
    setDeleteError(null);
    const result = await deleteProjectMedia(item.id);
    setPending(false);
    if (result.status === "error") {
      setDeleteError(result);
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
        {t("delete.confirm", { type: t(`types.${item.type}`) })}
      </p>
      {deleteError?.messageKey && (
        <p className="admin-alert" role="alert">
          {t(deleteError.messageKey, deleteError.messageValues)}
        </p>
      )}
      <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel} disabled={pending}>
          {t("cancel")}
        </button>
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: "#a33424", color: "#fff" }}
          onClick={handleDelete}
          disabled={pending}
        >
          {pending ? t("delete.deleting") : t("delete.confirmButton")}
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

function canUseAsCover(mediaItem: MediaItem) {
  return (
    mediaItem.type === "image" &&
    mediaItem.width === PROJECT_MEDIA_PRESETS.cover.width &&
    mediaItem.height === PROJECT_MEDIA_PRESETS.cover.height
  );
}

function mediaDimensionLabel(mediaItem: MediaItem, legacyLabel: string) {
  return mediaItem.width && mediaItem.height
    ? `${mediaItem.width} × ${mediaItem.height}px`
    : legacyLabel;
}

function browserMediaDimensions(
  file: File,
  mediaKind: "image" | "video",
): Promise<MediaDimensions | null> {
  const objectUrl = URL.createObjectURL(file);
  return mediaKind === "image"
    ? imageDimensions(objectUrl)
    : videoDimensions(objectUrl);
}

function imageDimensions(objectUrl: string): Promise<MediaDimensions | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    image.src = objectUrl;
  });
}

function videoDimensions(objectUrl: string): Promise<MediaDimensions | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: video.videoWidth, height: video.videoHeight });
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    video.preload = "metadata";
    video.src = objectUrl;
  });
}
