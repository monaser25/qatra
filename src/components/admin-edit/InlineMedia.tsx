"use client";

import { useRef, useState, type CSSProperties, type ChangeEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import {
  deleteProjectMedia,
  setProjectMediaCover,
  uploadProjectCover,
  uploadProjectMedia,
  type MediaActionState,
} from "@/lib/content/media-actions";
import { browserMediaDimensions } from "@/lib/content/media-browser";
import {
  isWideMedia,
  PROJECT_MEDIA_PRESETS,
  type ProjectMediaPreset,
} from "@/lib/content/media-rules";

import { useEditMode } from "./EditModeProvider";

const idleState: MediaActionState = { status: "idle", messageKey: null };
const acceptedCoverMediaTypes = "image/png,image/jpeg,image/webp";
const acceptedGalleryMediaTypes =
  "image/png,image/jpeg,image/webp,video/mp4";
const coverAspectRatio = presetAspectRatio("cover");
const squareAspectRatio = presetAspectRatio("square");
const wideAspectRatio = presetAspectRatio("wide");

type InlineCoverMedia = {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
};

type InlineGalleryMedia = {
  id: string;
  url: string;
  type: "image" | "video" | "document";
  alt_en: string | null;
  alt_ar: string | null;
  width: number | null;
  height: number | null;
  is_cover: boolean;
};

type InlineMediaError = Readonly<{
  messageKey: string | null;
  messageValues?: MediaActionState["messageValues"];
  detail?: string | null;
}>;

type InlineCoverProps = {
  projectId: string;
  slug: string;
  cover: InlineCoverMedia | null;
  title: string;
};

type InlineGalleryProps = {
  projectId: string;
  slug: string;
  title: string;
  items: InlineGalleryMedia[];
};

function localizedAlt(
  locale: string,
  en: string | null,
  ar: string | null,
  fallback: string,
) {
  return (locale === "ar" ? (ar ?? en ?? "") : (en ?? "")) || fallback;
}

function actionError(state: MediaActionState): InlineMediaError {
  return {
    messageKey: state.messageKey,
    messageValues: state.messageValues,
  };
}

function thrownError(error: unknown): InlineMediaError {
  return {
    messageKey: null,
    detail: error instanceof Error ? error.message : null,
  };
}

export function InlineCover({
  projectId,
  slug,
  cover,
  title,
}: InlineCoverProps) {
  const { editMode, canEditContent } = useEditMode();
  const canEdit = editMode && canEditContent;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Admin.inlineEdit.media");
  const mediaT = useTranslations("Admin.content.media");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<InlineMediaError | null>(null);

  const alt = cover
    ? localizedAlt(locale, cover.alt_en, cover.alt_ar, title)
    : title;

  async function uploadSelectedCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("preset", "cover");
    setPending(true);
    setConfirmRemove(false);
    setError(null);

    try {
      const actionState = await uploadProjectCover(
        projectId,
        idleState,
        formData,
      );
      if (actionState.status === "success") {
        router.refresh();
      } else {
        setError(actionError(actionState));
      }
    } catch (uploadError) {
      setError(thrownError(uploadError));
    } finally {
      setPending(false);
      event.target.value = "";
    }
  }

  async function requestCoverRemoval() {
    if (!cover) return;
    if (!confirmRemove) {
      setConfirmRemove(true);
      setError(null);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const actionState = await deleteProjectMedia(cover.id);
      if (actionState.status === "success") {
        router.refresh();
      } else {
        setError(actionError(actionState));
      }
    } catch (deleteError) {
      setError(thrownError(deleteError));
    } finally {
      setPending(false);
    }
  }

  if (!canEdit) {
    if (!cover) return null;

    return <CoverImage cover={cover} alt={alt} />;
  }

  const inputId = `${slug}-inline-cover-upload`;

  return (
    <div>
      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept={acceptedCoverMediaTypes}
        className="admin-media-input"
        onChange={uploadSelectedCover}
        disabled={pending}
      />
      {cover ? (
        <div
          className={`admin-editable admin-media-frame admin-media-cover${confirmRemove ? " is-confirming" : ""}`}
          style={{ aspectRatio: coverAspectRatio }}
        >
          <CoverImage cover={cover} alt={alt} fill />
          <div className="admin-media-overlay">
            {confirmRemove ? (
              <div className="admin-media-confirm" role="alert">
                <span>{t("confirmDelete")}</span>
                <div className="admin-media-confirm-actions">
                  <button
                    type="button"
                    className="admin-media-action"
                    onClick={() => setConfirmRemove(false)}
                    disabled={pending}
                  >
                    {t("cancel")}
                  </button>
                  <button
                    type="button"
                    className="admin-media-action admin-media-danger"
                    onClick={requestCoverRemoval}
                    disabled={pending}
                  >
                    {pending ? t("removing") : t("confirm")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-media-actions">
                <button
                  type="button"
                  className="admin-media-action"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={pending}
                >
                  {pending ? t("uploading") : t("changeCover")}
                </button>
                <button
                  type="button"
                  className="admin-media-action admin-media-danger"
                  onClick={requestCoverRemoval}
                  disabled={pending}
                >
                  {t("removeCover")}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="admin-media-add admin-media-add-cover"
          style={{
            aspectRatio: coverAspectRatio,
            borderRadius: "var(--r-lg) var(--r-lg) 0 0",
          }}
          onClick={() => fileInputRef.current?.click()}
          disabled={pending}
          aria-label={t("addCover")}
          title={t("addCover")}
        >
          <span aria-hidden="true">+</span>
          <b>{pending ? t("uploading") : t("addCover")}</b>
          <small>{t("coverHint")}</small>
        </button>
      )}
      {error ? (
        <p className="admin-edit-error admin-media-error" role="alert">
          <span>{t("error")}</span>
          {error.messageKey ? (
            <small>{mediaT(error.messageKey, error.messageValues)}</small>
          ) : error.detail ? (
            <small>{error.detail}</small>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

export function InlineGallery({
  projectId,
  slug,
  title,
  items,
}: InlineGalleryProps) {
  const { editMode, canEditContent } = useEditMode();
  const canEdit = editMode && canEditContent;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("Admin.inlineEdit.media");
  const mediaT = useTranslations("Admin.content.media");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<InlineMediaError | null>(null);

  async function uploadSelectedGalleryMedia(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setPendingKey("upload");
    setConfirmDeleteId(null);
    setError(null);

    try {
      const mediaKind = file.type === "video/mp4" ? "video" : "image";
      const dimensions = await browserMediaDimensions(file, mediaKind);
      if (!dimensions) {
        setError({ messageKey: "errors.dimensionsUnreadable" });
        return;
      }

      const preset: ProjectMediaPreset =
        mediaKind === "video"
          ? "video"
          : isWideMedia({ type: mediaKind, ...dimensions }, items.length)
            ? "wide"
            : "square";
      const formData = new FormData();
      formData.append("file", file);
      formData.append("preset", preset);
      formData.append("width", String(dimensions.width));
      formData.append("height", String(dimensions.height));

      const actionState = await uploadProjectMedia(
        projectId,
        idleState,
        formData,
      );
      if (actionState.status === "success") {
        router.refresh();
      } else {
        setError(actionError(actionState));
      }
    } catch (uploadError) {
      setError(thrownError(uploadError));
    } finally {
      setPendingKey(null);
      event.target.value = "";
    }
  }

  async function requestGalleryMediaDelete(mediaItem: InlineGalleryMedia) {
    if (confirmDeleteId !== mediaItem.id) {
      setConfirmDeleteId(mediaItem.id);
      setError(null);
      return;
    }

    setPendingKey(mediaItem.id);
    setError(null);

    try {
      const actionState = await deleteProjectMedia(mediaItem.id);
      if (actionState.status === "success") {
        router.refresh();
      } else {
        setError(actionError(actionState));
      }
    } catch (deleteError) {
      setError(thrownError(deleteError));
    } finally {
      setPendingKey(null);
    }
  }

  async function setGalleryMediaAsCover(mediaItem: InlineGalleryMedia) {
    setPendingKey(`cover-${mediaItem.id}`);
    setConfirmDeleteId(null);
    setError(null);

    try {
      const actionState = await setProjectMediaCover(projectId, mediaItem.id);
      if (actionState.status === "success") {
        router.refresh();
      } else {
        setError(actionError(actionState));
      }
    } catch (coverError) {
      setError(thrownError(coverError));
    } finally {
      setPendingKey(null);
    }
  }

  if (!canEdit) {
    if (!items.length) return null;

    return (
      <div className="cs-gallery reveal">
        {items.map((mediaItem, index) => (
          <GalleryMedia
            key={mediaItem.id}
            mediaItem={mediaItem}
            index={index}
            locale={locale}
            title={title}
          />
        ))}
      </div>
    );
  }

  const inputId = `${slug}-inline-gallery-upload`;
  const isBusy = pendingKey !== null;

  return (
    <div className="cs-gallery reveal in">
      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        accept={acceptedGalleryMediaTypes}
        className="admin-media-input"
        onChange={uploadSelectedGalleryMedia}
        disabled={isBusy}
      />
      {items.map((mediaItem, index) => {
        const isFullWidth = isWideMedia(mediaItem, index);
        const aspectRatio = isFullWidth
          ? wideAspectRatio
          : squareAspectRatio;
        const isConfirming = confirmDeleteId === mediaItem.id;
        const isItemPending =
          pendingKey === mediaItem.id ||
          pendingKey === `cover-${mediaItem.id}`;

        return (
          <div
            key={mediaItem.id}
            className={`admin-editable admin-media-frame admin-media-item${isFullWidth ? " full" : ""}${isConfirming ? " is-confirming" : ""}`}
            style={{ aspectRatio }}
          >
            <GalleryMedia
              mediaItem={mediaItem}
              index={index}
              locale={locale}
              title={title}
              fill
            />
            <div className="admin-media-overlay">
              {isConfirming ? (
                <div className="admin-media-confirm" role="alert">
                  <span>{t("confirmDelete")}</span>
                  <div className="admin-media-confirm-actions">
                    <button
                      type="button"
                      className="admin-media-action"
                      onClick={() => setConfirmDeleteId(null)}
                      disabled={isBusy}
                    >
                      {t("cancel")}
                    </button>
                    <button
                      type="button"
                      className="admin-media-action admin-media-danger"
                      onClick={() => requestGalleryMediaDelete(mediaItem)}
                      disabled={isBusy}
                    >
                      {isItemPending ? t("removing") : t("confirm")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="admin-media-delete"
                    onClick={() => requestGalleryMediaDelete(mediaItem)}
                    disabled={isBusy}
                    aria-label={t("deleteImage")}
                    title={t("deleteImage")}
                  >
                    ×
                  </button>
                  {!mediaItem.is_cover ? (
                    <button
                      type="button"
                      className="admin-media-chip"
                      onClick={() => setGalleryMediaAsCover(mediaItem)}
                      disabled={isBusy}
                    >
                      {isItemPending ? t("updating") : t("setCover")}
                    </button>
                  ) : null}
                </>
              )}
            </div>
          </div>
        );
      })}
      <button
        type="button"
        className="admin-media-add admin-media-gallery-add"
        style={{ aspectRatio: squareAspectRatio }}
        onClick={() => fileInputRef.current?.click()}
        disabled={isBusy}
        aria-label={t("addImage")}
        title={t("addImage")}
      >
        <span aria-hidden="true">+</span>
        <b>{pendingKey === "upload" ? t("uploading") : t("addImage")}</b>
        <small>{t("galleryHint")}</small>
      </button>
      {error ? (
        <p className="admin-edit-error admin-media-error full" role="alert">
          <span>{t("error")}</span>
          {error.messageKey ? (
            <small>{mediaT(error.messageKey, error.messageValues)}</small>
          ) : error.detail ? (
            <small>{error.detail}</small>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

function CoverImage({
  cover,
  alt,
  fill = false,
}: {
  cover: InlineCoverMedia;
  alt: string;
  fill?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cover.url}
      alt={alt}
      style={{
        width: "100%",
        ...(fill
          ? { height: "100%", aspectRatio: coverAspectRatio }
          : {}),
        borderRadius: "var(--r-lg) var(--r-lg) 0 0",
        display: "block",
        objectFit: "cover",
      }}
    />
  );
}

function GalleryMedia({
  mediaItem,
  index,
  locale,
  title,
  fill = false,
}: {
  mediaItem: InlineGalleryMedia;
  index: number;
  locale: string;
  title: string;
  fill?: boolean;
}) {
  const alt = localizedAlt(
    locale,
    mediaItem.alt_en,
    mediaItem.alt_ar,
    title,
  );
  const isFullWidth = isWideMedia(mediaItem, index);
  const aspectRatio = isFullWidth ? wideAspectRatio : squareAspectRatio;
  const extraClass = isFullWidth && !fill ? "full" : undefined;
  const style: CSSProperties = {
    width: "100%",
    ...(fill ? { height: "100%" } : {}),
    aspectRatio,
    objectFit: "cover",
  };

  if (mediaItem.type === "video") {
    return (
      <video
        src={mediaItem.url}
        style={style}
        controls
        preload="metadata"
        className={extraClass}
        aria-label={alt}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaItem.url}
      alt={alt}
      style={style}
      loading="lazy"
      className={extraClass}
    />
  );
}

function presetAspectRatio(preset: ProjectMediaPreset) {
  const { width, height } = PROJECT_MEDIA_PRESETS[preset];
  const divisor = greatestCommonDivisor(width, height);
  return `${width / divisor}/${height / divisor}`;
}

function greatestCommonDivisor(left: number, right: number): number {
  return right === 0 ? left : greatestCommonDivisor(right, left % right);
}
