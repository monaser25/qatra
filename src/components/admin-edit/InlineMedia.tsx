"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type ChangeEvent,
  type ReactNode,
} from "react";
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
  caption_en: string | null;
  caption_ar: string | null;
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
  publicItems: InlineGalleryMedia[];
  storyLead: ReactNode;
  storyMiddle: ReactNode;
  storyTail: ReactNode;
};

function localizedAlt(
  locale: string,
  en: string | null,
  ar: string | null,
  fallback: string,
) {
  return localizedText(locale, en, ar) || fallback;
}

function localizedText(
  locale: string,
  en: string | null,
  ar: string | null,
) {
  return locale === "ar" ? (ar ?? en ?? "") : (en ?? ar ?? "");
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
  publicItems,
  storyLead,
  storyMiddle,
  storyTail,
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
  const itemClasses = galleryItemClasses(items);
  const galleryClassName = `cs-gallery reveal${items.length === 1 ? " is-single" : ""}`;
  const publicLeadItems = publicItems.slice(0, 1);
  const publicContinuationItems = publicItems.slice(1);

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
    return (
      <>
        {storyLead}
        <PublicGalleryStage
          items={publicLeadItems}
          itemClasses={galleryItemClasses(publicLeadItems)}
          locale={locale}
          title={title}
          startIndex={0}
        />
        {storyMiddle}
        <PublicGalleryStage
          items={publicContinuationItems}
          itemClasses={galleryItemClasses(publicContinuationItems, 1)}
          locale={locale}
          title={title}
          startIndex={1}
        />
        {storyTail}
      </>
    );
  }

  const inputId = `${slug}-inline-gallery-upload`;
  const isBusy = pendingKey !== null;

  return (
    <>
      {storyLead}
      {storyMiddle}
      <section className="cs-media-stage cs-media-admin-stage bg-white">
        <div className="wrap">
          <div className={`${galleryClassName} in`}>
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
              const aspectRatio = mediaAspectRatio(mediaItem, index);
              const isConfirming = confirmDeleteId === mediaItem.id;
              const isItemPending =
                pendingKey === mediaItem.id ||
                pendingKey === `cover-${mediaItem.id}`;

              return (
                <figure className={itemClasses[index]} key={mediaItem.id}>
                  <div
                    className={`admin-editable admin-media-frame admin-media-item${isConfirming ? " is-confirming" : ""}`}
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
                  <GalleryCaption mediaItem={mediaItem} locale={locale} />
                </figure>
              );
            })}
            <button
              type="button"
              className="admin-media-add admin-media-gallery-add full"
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
        </div>
      </section>
      {storyTail}
    </>
  );
}

function PublicGalleryStage({
  items,
  itemClasses,
  locale,
  title,
  startIndex,
}: {
  items: InlineGalleryMedia[];
  itemClasses: string[];
  locale: string;
  title: string;
  startIndex: number;
}) {
  if (!items.length) return null;

  return (
    <section className="cs-media-stage bg-white">
      <div className="wrap">
        <div className={`cs-gallery reveal${items.length === 1 ? " is-single" : ""}`}>
          {items.map((mediaItem, index) => (
            <figure className={itemClasses[index]} key={mediaItem.id}>
              <GalleryMedia
                mediaItem={mediaItem}
                index={startIndex + index}
                locale={locale}
                title={title}
              />
              <GalleryCaption mediaItem={mediaItem} locale={locale} />
            </figure>
          ))}
        </div>
      </div>
    </section>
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
        ...(fill ? { height: "100%" } : {}),
        aspectRatio: coverAspectRatio,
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
  const dimensions = mediaDimensions(mediaItem, index);
  const style: CSSProperties = {
    width: "100%",
    ...(fill ? { height: "100%" } : {}),
    aspectRatio: `${dimensions.width}/${dimensions.height}`,
    objectFit: "cover",
  };

  if (mediaItem.type === "video") {
    return (
      <video
        src={mediaItem.url}
        width={dimensions.width}
        height={dimensions.height}
        style={style}
        controls
        preload="metadata"
        aria-label={alt}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={mediaItem.url}
      alt={alt}
      width={dimensions.width}
      height={dimensions.height}
      style={style}
      loading="lazy"
      decoding="async"
    />
  );
}

function GalleryCaption({
  mediaItem,
  locale,
}: {
  mediaItem: InlineGalleryMedia;
  locale: string;
}) {
  const caption = localizedText(
    locale,
    mediaItem.caption_en,
    mediaItem.caption_ar,
  );

  return caption ? <figcaption>{caption}</figcaption> : null;
}

function galleryItemClasses(items: InlineGalleryMedia[], indexOffset = 0) {
  const wideItems = items.map((item, index) =>
    isWideGalleryItem(item, index + indexOffset),
  );
  const stackAllItems = items.length === 1
    || (items.length === 2 && wideItems.some(Boolean));
  const standardItemIndexes = wideItems.flatMap((isWide, index) =>
    isWide ? [] : [index],
  );
  const unpairedItemIndex = standardItemIndexes.length % 2 === 1
    ? standardItemIndexes.at(-1)
    : undefined;

  return items.map((_, index) => {
    const isFullWidth = stackAllItems
      || wideItems[index]
      || index === unpairedItemIndex;
    const isConstrained = isFullWidth
      && galleryAspectRatio(items[index], index + indexOffset) < 1.3;
    return `cs-gallery-item${isFullWidth ? " full" : ""}${isConstrained ? " is-constrained" : ""}`;
  });
}

function galleryAspectRatio(mediaItem: InlineGalleryMedia, index: number) {
  const { width, height } = mediaDimensions(mediaItem, index);
  return width / height;
}

function isWideGalleryItem(mediaItem: InlineGalleryMedia, index: number) {
  if (mediaItem.width && mediaItem.height) {
    return mediaItem.width / mediaItem.height >= 2;
  }

  return isWideMedia(mediaItem, index);
}

function mediaAspectRatio(mediaItem: InlineGalleryMedia, index: number) {
  const { width, height } = mediaDimensions(mediaItem, index);
  return `${width}/${height}`;
}

function mediaDimensions(mediaItem: InlineGalleryMedia, index: number) {
  if (
    mediaItem.width
    && mediaItem.height
    && mediaItem.width > 0
    && mediaItem.height > 0
  ) {
    return { width: mediaItem.width, height: mediaItem.height };
  }

  const preset = mediaItem.type === "video"
    ? "video"
    : isWideMedia(mediaItem, index) ? "wide" : "square";
  return PROJECT_MEDIA_PRESETS[preset];
}

function presetAspectRatio(preset: ProjectMediaPreset) {
  const { width, height } = PROJECT_MEDIA_PRESETS[preset];
  const divisor = greatestCommonDivisor(width, height);
  return `${width / divisor}/${height / divisor}`;
}

function greatestCommonDivisor(left: number, right: number): number {
  return right === 0 ? left : greatestCommonDivisor(right, left % right);
}
