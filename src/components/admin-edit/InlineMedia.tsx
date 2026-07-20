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

import { useEditMode } from "./EditModeProvider";

const idleState: MediaActionState = { status: "idle", message: null };
const acceptedMediaTypes = "image/png,image/jpeg,image/webp,video/mp4";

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
  is_cover: boolean;
};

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

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : null;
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alt = cover ? localizedAlt(locale, cover.alt_en, cover.alt_ar, title) : title;

  async function uploadSelectedCover(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setPending(true);
    setConfirmRemove(false);
    setError(null);

    try {
      const result = await uploadProjectCover(projectId, idleState, formData);
      if (result.status === "success") {
        router.refresh();
      } else {
        setError(result.message ?? "");
      }
    } catch (uploadError) {
      setError(errorMessage(uploadError) ?? "");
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
      const result = await deleteProjectMedia(cover.id);
      if (result.status === "success") {
        router.refresh();
      } else {
        setError(result.message ?? "");
      }
    } catch (deleteError) {
      setError(errorMessage(deleteError) ?? "");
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
        accept={acceptedMediaTypes}
        className="admin-media-input"
        onChange={uploadSelectedCover}
        disabled={pending}
      />
      {cover ? (
        <div
          className={`admin-editable admin-media-frame admin-media-cover${
            confirmRemove ? " is-confirming" : ""
          }`}
        >
          <CoverImage cover={cover} alt={alt} />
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
          style={{ aspectRatio: "16/10", borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}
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
      {error !== null ? (
        <p className="admin-edit-error admin-media-error" role="alert">
          <span>{t("error")}</span>
          {error ? <small>{error}</small> : null}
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function uploadSelectedGalleryMedia(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setPendingKey("upload");
    setConfirmDeleteId(null);
    setError(null);

    try {
      const result = await uploadProjectMedia(projectId, idleState, formData);
      if (result.status === "success") {
        router.refresh();
      } else {
        setError(result.message ?? "");
      }
    } catch (uploadError) {
      setError(errorMessage(uploadError) ?? "");
    } finally {
      setPendingKey(null);
      event.target.value = "";
    }
  }

  async function requestGalleryMediaDelete(item: InlineGalleryMedia) {
    if (confirmDeleteId !== item.id) {
      setConfirmDeleteId(item.id);
      setError(null);
      return;
    }

    setPendingKey(item.id);
    setError(null);

    try {
      const result = await deleteProjectMedia(item.id);
      if (result.status === "success") {
        router.refresh();
      } else {
        setError(result.message ?? "");
      }
    } catch (deleteError) {
      setError(errorMessage(deleteError) ?? "");
    } finally {
      setPendingKey(null);
    }
  }

  async function setGalleryMediaAsCover(item: InlineGalleryMedia) {
    setPendingKey(`cover-${item.id}`);
    setConfirmDeleteId(null);
    setError(null);

    try {
      const result = await setProjectMediaCover(projectId, item.id);
      if (result.status === "success") {
        router.refresh();
      } else {
        setError(result.message ?? "");
      }
    } catch (coverError) {
      setError(errorMessage(coverError) ?? "");
    } finally {
      setPendingKey(null);
    }
  }

  if (!canEdit) {
    if (!items.length) return null;

    return (
      <div className="cs-gallery reveal">
        {items.map((item, index) => (
          <GalleryMedia
            key={item.id}
            item={item}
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
        accept={acceptedMediaTypes}
        className="admin-media-input"
        onChange={uploadSelectedGalleryMedia}
        disabled={isBusy}
      />
      {items.map((item, index) => {
        const isFullWidth = index % 3 === 2;
        const aspectRatio = isFullWidth ? "16/7" : "1/1";
        const isConfirming = confirmDeleteId === item.id;
        const isItemPending =
          pendingKey === item.id || pendingKey === `cover-${item.id}`;

        return (
          <div
            key={item.id}
            className={`admin-editable admin-media-frame admin-media-item${
              isFullWidth ? " full" : ""
            }${isConfirming ? " is-confirming" : ""}`}
            style={{ aspectRatio }}
          >
            <GalleryMedia
              item={item}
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
                      onClick={() => requestGalleryMediaDelete(item)}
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
                    onClick={() => requestGalleryMediaDelete(item)}
                    disabled={isBusy}
                    aria-label={t("deleteImage")}
                    title={t("deleteImage")}
                  >
                    ×
                  </button>
                  {!item.is_cover ? (
                    <button
                      type="button"
                      className="admin-media-chip"
                      onClick={() => setGalleryMediaAsCover(item)}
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
        style={{ aspectRatio: "1/1" }}
        onClick={() => fileInputRef.current?.click()}
        disabled={isBusy}
        aria-label={t("addImage")}
        title={t("addImage")}
      >
        <span aria-hidden="true">+</span>
        <b>{pendingKey === "upload" ? t("uploading") : t("addImage")}</b>
        <small>{t("galleryHint")}</small>
      </button>
      {error !== null ? (
        <p className="admin-edit-error admin-media-error full" role="alert">
          <span>{t("error")}</span>
          {error ? <small>{error}</small> : null}
        </p>
      ) : null}
    </div>
  );
}

function CoverImage({ cover, alt }: { cover: InlineCoverMedia; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cover.url}
      alt={alt}
      style={{
        width: "100%",
        aspectRatio: "16/10",
        borderRadius: "var(--r-lg) var(--r-lg) 0 0",
        display: "block",
        objectFit: "cover",
      }}
    />
  );
}

function GalleryMedia({
  item,
  index,
  locale,
  title,
  fill = false,
}: {
  item: InlineGalleryMedia;
  index: number;
  locale: string;
  title: string;
  fill?: boolean;
}) {
  const alt = localizedAlt(locale, item.alt_en, item.alt_ar, title);
  const isFullWidth = index % 3 === 2;
  const aspectRatio = isFullWidth ? "16/7" : "1/1";
  const extraClass = isFullWidth && !fill ? "full" : undefined;
  const style: CSSProperties = {
    width: "100%",
    ...(fill ? { height: "100%" } : {}),
    aspectRatio,
    objectFit: "cover",
  };

  if (item.type === "video") {
    return (
      <video
        src={item.url}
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
      src={item.url}
      alt={alt}
      style={style}
      loading="lazy"
      className={extraClass}
    />
  );
}
