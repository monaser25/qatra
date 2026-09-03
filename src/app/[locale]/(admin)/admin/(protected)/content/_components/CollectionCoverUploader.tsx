"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import {
  removeCollectionCover,
  updateCollectionCoverAltText,
  uploadCollectionCover,
  type CollectionCoverActionState,
} from "@/lib/content/collection-cover-actions";
import { browserMediaDimensions } from "@/lib/content/media-browser";
import {
  PROJECT_MEDIA_PRESETS,
  dimensionsMatchPreset,
  type MediaDimensions,
} from "@/lib/content/media-rules";

type FileError = Readonly<{
  key: string;
  values?: Readonly<Record<string, string | number>>;
}>;

type Props = Readonly<{
  collectionId: string;
  coverAltAr: string;
  coverAltEn: string;
  coverUrl: string;
  locale: "en" | "ar";
}>;

const idleState: CollectionCoverActionState = {
  status: "idle",
  messageKey: null,
};

export function CollectionCoverUploader({
  collectionId,
  coverAltAr,
  coverAltEn,
  coverUrl,
  locale,
}: Props) {
  const t = useTranslations("Admin.content.collectionCover");
  const mediaT = useTranslations("Admin.content.media.meta");
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [selectedDimensions, setSelectedDimensions] =
    useState<MediaDimensions | null>(null);
  const [fileError, setFileError] = useState<FileError | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadState, formAction, pending] = useActionState(
    submitCollectionCover,
    idleState,
  );

  useEffect(() => () => revokePreviewUrl(previewUrlRef), []);

  async function submitCollectionCover(
    previousState: CollectionCoverActionState,
    formData: FormData,
  ) {
    const nextState = await uploadCollectionCover(
      collectionId,
      previousState,
      formData,
    );
    if (nextState.status === "success") {
      clearSelection();
      router.refresh();
    }
    return nextState;
  }

  async function inspectFile(file: File | undefined) {
    revokePreviewUrl(previewUrlRef);
    const nextPreviewUrl = file ? URL.createObjectURL(file) : null;
    previewUrlRef.current = nextPreviewUrl;
    setPreviewUrl(nextPreviewUrl);
    setSelectedDimensions(null);
    setFileError(null);
    if (!file) return;

    const dimensions = await browserMediaDimensions(file, "image");
    if (!dimensions) {
      setFileError({ key: "errors.dimensionsUnreadable" });
      return;
    }
    setSelectedDimensions(dimensions);
    if (!dimensionsMatchPreset("cover", dimensions)) {
      setFileError({
        key: "errors.wrongDimensions",
        values: {
          requiredWidth: PROJECT_MEDIA_PRESETS.cover.width,
          requiredHeight: PROJECT_MEDIA_PRESETS.cover.height,
          actualWidth: dimensions.width,
          actualHeight: dimensions.height,
        },
      });
    }
  }

  function clearSelection() {
    revokePreviewUrl(previewUrlRef);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setPreviewUrl(null);
    setSelectedDimensions(null);
    setFileError(null);
  }

  const message = fileError
    ? {
        status: "error" as const,
        messageKey: fileError.key,
        messageValues: fileError.values,
      }
    : uploadState;
  const currentAlt = locale === "ar" ? coverAltAr || coverAltEn : coverAltEn;

  return (
    <section className="admin-card content-stack">
      <div>
        <h2>{t("title")}</h2>
        <p className="admin-muted">{t("help", PROJECT_MEDIA_PRESETS.cover)}</p>
      </div>
      {coverUrl ? (
        <>
          <div className="project-cover-preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- Existing covers can be external HTTPS URLs. */}
            <img alt={currentAlt || t("currentPreviewAlt")} src={coverUrl} />
          </div>
          <ExistingCoverControls
            collectionId={collectionId}
            coverAltAr={coverAltAr}
            coverAltEn={coverAltEn}
            onChanged={() => router.refresh()}
          />
        </>
      ) : null}
      <form action={formAction} className="project-cover-upload">
        <div className="admin-field">
          <label htmlFor={`collection-cover-file-${collectionId}`}>
            {coverUrl ? t("replaceFile") : t("chooseFile")}
          </label>
          <input
            accept="image/png,image/jpeg,image/webp"
            disabled={pending}
            id={`collection-cover-file-${collectionId}`}
            name="file"
            onChange={(event) => {
              void inspectFile(event.currentTarget.files?.[0]);
            }}
            ref={fileInputRef}
            required
            type="file"
          />
          <small>{t("formats")}</small>
        </div>
        {previewUrl ? (
          <div className="project-cover-upload-review">
            {/* eslint-disable-next-line @next/next/no-img-element -- This is a local object URL preview. */}
            <img alt={t("selectedPreviewAlt")} src={previewUrl} />
            <div className="project-cover-upload-meta">
              <div className="admin-field" dir="ltr">
                <label htmlFor={`collection-cover-alt-en-${collectionId}`}>
                  {mediaT("altEn")}
                </label>
                <input
                  defaultValue={coverAltEn}
                  id={`collection-cover-alt-en-${collectionId}`}
                  name="cover_alt_en"
                  placeholder={mediaT("altEnPlaceholder")}
                  type="text"
                />
              </div>
              <div className="admin-field" dir="rtl">
                <label htmlFor={`collection-cover-alt-ar-${collectionId}`}>
                  {mediaT("altAr")}
                </label>
                <input
                  defaultValue={coverAltAr}
                  id={`collection-cover-alt-ar-${collectionId}`}
                  name="cover_alt_ar"
                  placeholder={mediaT("altArPlaceholder")}
                  type="text"
                />
              </div>
            </div>
          </div>
        ) : null}
        {selectedDimensions && !fileError ? (
          <p className="project-media-verified" role="status">
            {t("verified", selectedDimensions)}
          </p>
        ) : null}
        <ActionMessage state={message} />
        <button
          className="btn btn-primary btn-sm"
          disabled={pending || Boolean(fileError) || !selectedDimensions}
          type="submit"
        >
          {pending ? t("uploading") : coverUrl ? t("replace") : t("upload")}
        </button>
      </form>
    </section>
  );
}

function ExistingCoverControls({
  collectionId,
  coverAltAr,
  coverAltEn,
  onChanged,
}: Readonly<{
  collectionId: string;
  coverAltAr: string;
  coverAltEn: string;
  onChanged: () => void;
}>) {
  const t = useTranslations("Admin.content.collectionCover");
  const mediaT = useTranslations("Admin.content.media.meta");
  const [altState, altFormAction, altPending] = useActionState(
    saveAltText,
    idleState,
  );

  async function saveAltText(
    previousState: CollectionCoverActionState,
    formData: FormData,
  ) {
    const nextState = await updateCollectionCoverAltText(
      collectionId,
      previousState,
      formData,
    );
    if (nextState.status === "success") onChanged();
    return nextState;
  }

  return (
    <>
      <form action={altFormAction} className="project-cover-meta-form">
        <h3>{t("altTextTitle")}</h3>
        <div className="project-cover-alt-fields">
          <div className="admin-field" dir="ltr">
            <label htmlFor={`collection-current-cover-alt-en-${collectionId}`}>
              {mediaT("altEn")}
            </label>
            <input
              defaultValue={coverAltEn}
              id={`collection-current-cover-alt-en-${collectionId}`}
              name="cover_alt_en"
              placeholder={mediaT("altEnPlaceholder")}
              type="text"
            />
          </div>
          <div className="admin-field" dir="rtl">
            <label htmlFor={`collection-current-cover-alt-ar-${collectionId}`}>
              {mediaT("altAr")}
            </label>
            <input
              defaultValue={coverAltAr}
              id={`collection-current-cover-alt-ar-${collectionId}`}
              name="cover_alt_ar"
              placeholder={mediaT("altArPlaceholder")}
              type="text"
            />
          </div>
        </div>
        <ActionMessage state={altState} />
        <button className="btn btn-primary btn-sm" disabled={altPending} type="submit">
          {altPending ? t("savingAlt") : t("saveAlt")}
        </button>
      </form>
      <RemoveCoverControl collectionId={collectionId} onRemoved={onChanged} />
    </>
  );
}

function RemoveCoverControl({
  collectionId,
  onRemoved,
}: Readonly<{
  collectionId: string;
  onRemoved: () => void;
}>) {
  const t = useTranslations("Admin.content.collectionCover");
  const mediaT = useTranslations("Admin.content.media");
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [removeState, setRemoveState] = useState<CollectionCoverActionState>(idleState);

  async function removeCover() {
    setPending(true);
    const nextState = await removeCollectionCover(collectionId);
    setPending(false);
    setRemoveState(nextState);
    if (nextState.status !== "error") onRemoved();
  }

  if (!confirming) {
    return (
      <button
        className="btn btn-ghost btn-sm project-media-delete-button"
        onClick={() => setConfirming(true)}
        type="button"
      >
        {t("remove")}
      </button>
    );
  }

  return (
    <div className="project-media-delete-confirm">
      <p>{t("removeConfirm")}</p>
      <ActionMessage state={removeState} />
      <div>
        <button
          className="btn btn-ghost btn-sm"
          disabled={pending}
          onClick={() => setConfirming(false)}
          type="button"
        >
          {mediaT("cancel")}
        </button>
        <button
          className="btn btn-sm project-media-delete-confirm-button"
          disabled={pending}
          onClick={() => void removeCover()}
          type="button"
        >
          {pending ? t("removing") : t("confirmRemove")}
        </button>
      </div>
    </div>
  );
}

function ActionMessage({
  state,
}: Readonly<{
  state: Pick<
    CollectionCoverActionState,
    "messageKey" | "messageValues" | "status"
  >;
}>) {
  const t = useTranslations("Admin.content.collectionCover");
  if (!state.messageKey) return null;

  return (
    <p
      className={state.status === "success" ? "admin-success" : "admin-alert"}
      role={state.status === "error" ? "alert" : "status"}
    >
      {t(state.messageKey, state.messageValues)}
    </p>
  );
}

function revokePreviewUrl(previewUrlRef: MutableRefObject<string | null>) {
  if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  previewUrlRef.current = null;
}
