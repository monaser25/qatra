"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { browserMediaDimensions } from "@/lib/content/media-browser";
import {
  deleteProjectMedia,
  reorderProjectMedia,
  updateProjectMediaMeta,
  type MediaActionState,
} from "@/lib/content/media-actions";
import {
  PROJECT_MEDIA_PRESETS,
  dimensionsMatchPreset,
  mediaKindMatchesPreset,
  type MediaDimensions,
  type ProjectMediaPreset,
} from "@/lib/content/media-rules";
import {
  uploadProjectCoverForWizard,
  uploadProjectGalleryMediaForWizard,
  type WizardMediaUploadState,
} from "@/lib/content/wizard-media-actions";

import {
  useProjectWizardState,
  type WizardMediaItem,
} from "./ProjectWizardRail";
import { WizardStepNav } from "./WizardStepNav";

type GalleryPreset = Exclude<ProjectMediaPreset, "cover">;
type MediaFileError = Readonly<{
  key: string;
  values?: Readonly<Record<string, string | number>>;
}>;
type MediaMetaValues = Readonly<{
  alt_en: string | null;
  alt_ar: string | null;
  caption_en: string | null;
  caption_ar: string | null;
}>;

const galleryPresets: readonly GalleryPreset[] = ["square", "wide", "video"];
const idleActionState: MediaActionState = {
  status: "idle",
  messageKey: null,
};
const idleUploadState: WizardMediaUploadState = {
  ...idleActionState,
  mediaRows: null,
};

export function ProjectWizardMediaStep({
  locale,
  projectId,
}: Readonly<{
  locale: "en" | "ar";
  projectId: string;
}>) {
  const t = useTranslations("Admin.content.wizard");
  const { mediaRows } = useProjectWizardState();
  const coverRow = mediaRows.find((mediaRow) => mediaRow.is_cover);
  const galleryRows = mediaRows.filter((mediaRow) => !mediaRow.is_cover);

  return (
    <div className="project-media-step" dir={locale === "ar" ? "rtl" : "ltr"}>
      <header className="project-media-step-header">
        <h2>{t("images.heading")}</h2>
        <p>{t("images.intro")}</p>
      </header>

      <CoverSection
        coverRow={coverRow}
        locale={locale}
        projectId={projectId}
      />
      <GallerySection
        galleryRows={galleryRows}
        locale={locale}
        projectId={projectId}
      />

      <footer className="project-wizard-footer">
        <span className="project-wizard-save-status is-saved" role="status">
          <span aria-hidden="true" className="project-wizard-save-dot" />
          {t("saveStates.saved")}
        </span>
        <div className="project-wizard-footer-actions">
          <Link className="btn btn-ghost btn-sm" href="/admin/content/projects">
            {t("finishLater")}
          </Link>
          <WizardStepNav
            currentStep="images"
            entity="projects"
            entityId={projectId}
          />
        </div>
      </footer>
    </div>
  );
}

function CoverSection({
  coverRow,
  locale,
  projectId,
}: Readonly<{
  coverRow: WizardMediaItem | undefined;
  locale: "en" | "ar";
  projectId: string;
}>) {
  const t = useTranslations("Admin.content.wizard.images");
  const coverSize = PROJECT_MEDIA_PRESETS.cover;

  return (
    <section aria-labelledby="project-cover-title" className="project-cover-zone">
      <div className="project-media-section-heading">
        <div>
          <span className="project-media-eyebrow">{t("cover.eyebrow")}</span>
          <h3 id="project-cover-title">{t("cover.title")}</h3>
        </div>
        <strong className="project-media-required-size">
          {t("cover.requiredSize", coverSize)}
        </strong>
      </div>
      <p className="project-media-section-copy">{t("cover.reason")}</p>

      {coverRow ? (
        <CoverEditor coverRow={coverRow} locale={locale} projectId={projectId} />
      ) : (
        <CoverUploadForm projectId={projectId} />
      )}

      <p className="project-media-computer-note">{t("cover.computerOnly")}</p>
    </section>
  );
}

function CoverEditor({
  coverRow,
  locale,
  projectId,
}: Readonly<{
  coverRow: WizardMediaItem;
  locale: "en" | "ar";
  projectId: string;
}>) {
  const t = useTranslations("Admin.content.wizard.images");

  return (
    <div className="project-cover-editor">
      <div className="project-cover-preview">
        {/* Public storage hosts vary by deployment, so this follows the existing
            media manager instead of hard-coding a remote image host. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={localizedAlt(coverRow, locale) || t("cover.previewAlt")}
          src={coverRow.publicUrl}
        />
      </div>
      <div className="project-cover-details">
        {verifiedCoverDimensions(coverRow) ? (
          <p className="project-media-verified">
            {t("cover.verified", {
              width: coverRow.width,
              height: coverRow.height,
            })}
          </p>
        ) : (
          <p className="project-media-gate-note">
            {t("cover.sizeUnverified", PROJECT_MEDIA_PRESETS.cover)}
          </p>
        )}
        <CoverMetaForm coverRow={coverRow} />
        <div className="project-cover-actions">
          <details className="project-cover-replace">
            <summary className="btn btn-ghost btn-sm">
              {t("cover.replace")}
            </summary>
            <CoverUploadForm projectId={projectId} />
          </details>
          <DeleteMediaControl
            confirmText={t("cover.deleteConfirm")}
            mediaId={coverRow.id}
          />
        </div>
      </div>
    </div>
  );
}

function CoverUploadForm({ projectId }: Readonly<{ projectId: string }>) {
  const t = useTranslations("Admin.content.wizard.images");
  const mediaT = useTranslations("Admin.content.media");
  const { replaceMediaRows } = useProjectWizardState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [selectedDimensions, setSelectedDimensions] =
    useState<MediaDimensions | null>(null);
  const [fileError, setFileError] = useState<MediaFileError | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadState, formAction, uploadPending] = useActionState(
    submitCover,
    idleUploadState,
  );

  useEffect(() => {
    return () => revokePreviewUrl(previewUrlRef);
  }, []);

  async function submitCover(
    previousState: WizardMediaUploadState,
    formData: FormData,
  ) {
    const nextState = await uploadProjectCoverForWizard(
      projectId,
      previousState,
      formData,
    );
    if (nextState.mediaRows) {
      replaceMediaRows(nextState.mediaRows);
      clearCoverSelection();
    }
    return nextState;
  }

  async function inspectCoverFile(file: File | undefined) {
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
      setFileError(wrongDimensionsError("cover", dimensions));
    }
  }

  function clearCoverSelection() {
    revokePreviewUrl(previewUrlRef);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setPreviewUrl(null);
    setSelectedDimensions(null);
    setFileError(null);
  }

  return (
    <form action={formAction} className="project-cover-upload">
      <div className="project-cover-empty-copy">
        <strong>{t("cover.chooseInstruction")}</strong>
        <span>{t("cover.emptyHelp")}</span>
      </div>
      <div className="admin-field project-media-file-field">
        <label htmlFor="wizard-cover-file">{t("cover.chooseFile")}</label>
        <input
          accept="image/png,image/jpeg,image/webp"
          disabled={uploadPending}
          id="wizard-cover-file"
          name="file"
          onChange={(event) => {
            void inspectCoverFile(event.currentTarget.files?.[0]);
          }}
          ref={fileInputRef}
          required
          type="file"
        />
        <small>{t("cover.formats")}</small>
      </div>

      {previewUrl ? (
        <div className="project-cover-upload-review">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={t("cover.selectedPreviewAlt")} src={previewUrl} />
          <div className="project-cover-upload-meta">
            <div className="admin-field" dir="ltr">
              <label htmlFor="wizard-cover-upload-alt-en">
                {mediaT("meta.altEn")}
              </label>
              <input
                id="wizard-cover-upload-alt-en"
                name="alt_en"
                placeholder={mediaT("meta.altEnPlaceholder")}
                type="text"
              />
              <small className="project-cover-alt-help">
                {t("cover.altHelp")}
              </small>
            </div>
            <div className="admin-field" dir="rtl">
              <label htmlFor="wizard-cover-upload-alt-ar">
                {mediaT("meta.altAr")}
              </label>
              <input
                id="wizard-cover-upload-alt-ar"
                name="alt_ar"
                placeholder={mediaT("meta.altArPlaceholder")}
                type="text"
              />
            </div>
          </div>
        </div>
      ) : null}

      <input name="width" type="hidden" value={selectedDimensions?.width ?? ""} />
      <input name="height" type="hidden" value={selectedDimensions?.height ?? ""} />
      {selectedDimensions && !fileError ? (
        <p className="project-media-verified" role="status">
          {mediaT("upload.verified", selectedDimensions)}
        </p>
      ) : null}
      <ActionMessage state={fileError ? fileErrorState(fileError) : uploadState} />
      <button
        className="btn btn-primary btn-sm project-media-upload-button"
        disabled={uploadPending || Boolean(fileError) || !selectedDimensions}
        type="submit"
      >
        {uploadPending ? t("cover.uploading") : t("cover.upload")}
      </button>
    </form>
  );
}

function CoverMetaForm({ coverRow }: Readonly<{ coverRow: WizardMediaItem }>) {
  const t = useTranslations("Admin.content.wizard.images");
  const mediaT = useTranslations("Admin.content.media");
  const { updateMediaRows } = useProjectWizardState();
  const submittedMetaRef = useRef<MediaMetaValues | null>(null);
  const updateAction = updateProjectMediaMeta.bind(null, coverRow.id);
  const [state, formAction, pending] = useActionState(
    updateAction,
    idleActionState,
  );

  useEffect(() => {
    if (state.status !== "success" || !submittedMetaRef.current) return;
    const submittedMeta = submittedMetaRef.current;
    updateMediaRows((currentRows) =>
      currentRows.map((mediaRow) =>
        mediaRow.id === coverRow.id
          ? { ...mediaRow, ...submittedMeta }
          : mediaRow
      ),
    );
  }, [coverRow.id, state, updateMediaRows]);

  function submitMeta(formData: FormData) {
    submittedMetaRef.current = mediaMetaValues(formData);
    formAction(formData);
  }

  return (
    <form action={submitMeta} className="project-cover-meta-form">
      <div className="project-cover-alt-fields">
        <div className="admin-field" dir="ltr">
          <label htmlFor={`wizard-cover-alt-en-${coverRow.id}`}>
            {mediaT("meta.altEn")}
          </label>
          <input
            defaultValue={coverRow.alt_en ?? ""}
            id={`wizard-cover-alt-en-${coverRow.id}`}
            name="alt_en"
            placeholder={mediaT("meta.altEnPlaceholder")}
            type="text"
          />
        </div>
        <div className="admin-field" dir="rtl">
          <label htmlFor={`wizard-cover-alt-ar-${coverRow.id}`}>
            {mediaT("meta.altAr")}
          </label>
          <input
            defaultValue={coverRow.alt_ar ?? ""}
            id={`wizard-cover-alt-ar-${coverRow.id}`}
            name="alt_ar"
            placeholder={mediaT("meta.altArPlaceholder")}
            type="text"
          />
        </div>
      </div>
      <input name="caption_en" type="hidden" value={coverRow.caption_en ?? ""} />
      <input name="caption_ar" type="hidden" value={coverRow.caption_ar ?? ""} />
      {!coverRow.alt_en?.trim() ? (
        <p className="project-media-gate-note">{t("cover.altRequired")}</p>
      ) : null}
      <ActionMessage state={state} />
      <button className="btn btn-primary btn-sm" disabled={pending} type="submit">
        {pending ? mediaT("saving") : t("cover.saveAlt")}
      </button>
    </form>
  );
}

function GallerySection({
  galleryRows,
  locale,
  projectId,
}: Readonly<{
  galleryRows: WizardMediaItem[];
  locale: "en" | "ar";
  projectId: string;
}>) {
  const t = useTranslations("Admin.content.wizard.images");
  const { mediaRows, updateMediaRows } = useProjectWizardState();
  const [orderState, setOrderState] = useState<MediaActionState>(idleActionState);
  const [reorderPending, setReorderPending] = useState(false);

  async function moveGalleryRow(mediaId: string, offset: number) {
    const nextGalleryRows = galleryRowsAfterMove(galleryRows, mediaId, offset);
    if (!nextGalleryRows) return;

    const previousRows = mediaRows;
    const nextRows = applyGalleryOrder(mediaRows, nextGalleryRows);
    updateMediaRows(() => nextRows);
    setReorderPending(true);
    const nextState = await reorderProjectMedia(
      projectId,
      nextRows.map((mediaRow) => mediaRow.id),
    );
    setReorderPending(false);
    setOrderState(nextState);
    if (nextState.status === "error") {
      updateMediaRows(() => previousRows);
    }
  }

  return (
    <section aria-labelledby="project-gallery-title" className="project-gallery-zone">
      <div className="project-media-section-heading">
        <div>
          <span className="project-media-eyebrow">{t("gallery.eyebrow")}</span>
          <h3 id="project-gallery-title">{t("gallery.title")}</h3>
        </div>
        <span className="project-gallery-count">
          {t("gallery.count", { count: galleryRows.length })}
        </span>
      </div>
      <p className="project-media-section-copy">{t("gallery.help")}</p>

      {galleryRows.length ? (
        <div className="project-gallery-list">
          {galleryRows.map((mediaRow, index) => (
            <GalleryMediaRow
              index={index}
              key={mediaRow.id}
              locale={locale}
              mediaRow={mediaRow}
              moveDown={() => void moveGalleryRow(mediaRow.id, 1)}
              moveUp={() => void moveGalleryRow(mediaRow.id, -1)}
              reorderPending={reorderPending}
              total={galleryRows.length}
            />
          ))}
        </div>
      ) : (
        <p className="project-gallery-empty">{t("gallery.empty")}</p>
      )}
      <ActionMessage state={orderState} />

      <details className="project-gallery-add">
        <summary className="btn btn-ghost btn-sm">{t("gallery.add")}</summary>
        <GalleryUploadForm projectId={projectId} />
      </details>
    </section>
  );
}

function GalleryUploadForm({ projectId }: Readonly<{ projectId: string }>) {
  const t = useTranslations("Admin.content.wizard.images");
  const mediaT = useTranslations("Admin.content.media");
  const { replaceMediaRows } = useProjectWizardState();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPreset, setSelectedPreset] = useState<GalleryPreset>("square");
  const [selectedDimensions, setSelectedDimensions] =
    useState<MediaDimensions | null>(null);
  const [fileError, setFileError] = useState<MediaFileError | null>(null);
  const [uploadState, formAction, uploadPending] = useActionState(
    submitGalleryMedia,
    idleUploadState,
  );

  async function submitGalleryMedia(
    previousState: WizardMediaUploadState,
    formData: FormData,
  ) {
    const nextState = await uploadProjectGalleryMediaForWizard(
      projectId,
      previousState,
      formData,
    );
    if (nextState.mediaRows) {
      replaceMediaRows(nextState.mediaRows);
      clearGallerySelection();
    }
    return nextState;
  }

  async function inspectGalleryFile(file: File | undefined) {
    setSelectedDimensions(null);
    setFileError(null);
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
      setFileError(wrongDimensionsError(selectedPreset, dimensions));
    }
  }

  function selectPreset(nextPreset: GalleryPreset) {
    setSelectedPreset(nextPreset);
    clearGallerySelection();
  }

  function clearGallerySelection() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSelectedDimensions(null);
    setFileError(null);
  }

  return (
    <form action={formAction} className="project-gallery-upload-form">
      <div className="admin-field">
        <label htmlFor="wizard-gallery-preset">{mediaT("upload.slotLabel")}</label>
        <select
          id="wizard-gallery-preset"
          name="preset"
          onChange={(event) => {
            selectPreset(event.currentTarget.value as GalleryPreset);
          }}
          value={selectedPreset}
        >
          {galleryPresets.map((preset) => (
            <option key={preset} value={preset}>{mediaT(`slots.${preset}`)}</option>
          ))}
        </select>
      </div>
      <div className="admin-field">
        <label htmlFor="wizard-gallery-file">{mediaT("upload.fileLabel")}</label>
        <input
          accept={selectedPreset === "video" ? "video/mp4" : "image/png,image/jpeg,image/webp"}
          disabled={uploadPending}
          id="wizard-gallery-file"
          name="file"
          onChange={(event) => {
            void inspectGalleryFile(event.currentTarget.files?.[0]);
          }}
          ref={fileInputRef}
          required
          type="file"
        />
        <small>{mediaT("upload.formats")}</small>
      </div>
      <input name="width" type="hidden" value={selectedDimensions?.width ?? ""} />
      <input name="height" type="hidden" value={selectedDimensions?.height ?? ""} />
      {selectedDimensions && !fileError ? (
        <p className="project-media-verified" role="status">
          {mediaT("upload.verified", selectedDimensions)}
        </p>
      ) : null}
      <ActionMessage state={fileError ? fileErrorState(fileError) : uploadState} />
      <button
        className="btn btn-primary btn-sm"
        disabled={uploadPending || Boolean(fileError) || !selectedDimensions}
        type="submit"
      >
        {uploadPending ? mediaT("upload.uploading") : t("gallery.upload")}
      </button>
    </form>
  );
}

function GalleryMediaRow({
  index,
  locale,
  mediaRow,
  moveDown,
  moveUp,
  reorderPending,
  total,
}: Readonly<{
  index: number;
  locale: "en" | "ar";
  mediaRow: WizardMediaItem;
  moveDown: () => void;
  moveUp: () => void;
  reorderPending: boolean;
  total: number;
}>) {
  const t = useTranslations("Admin.content.wizard.images");
  const mediaT = useTranslations("Admin.content.media");
  const [editing, setEditing] = useState(false);
  const slot = gallerySlot(mediaRow);

  return (
    <article className="project-gallery-item">
      <MediaPreview locale={locale} mediaRow={mediaRow} />
      <div className="project-gallery-item-copy">
        <div className="project-gallery-item-meta">
          <span className="project-gallery-slot">
            {slot ? mediaT(`slots.${slot}`) : mediaT(`types.${mediaRow.type}`)}
          </span>
          <span>{mediaDimensionLabel(mediaRow, mediaT("legacySize"))}</span>
          <span>{formatBytes(mediaRow.size_bytes)}</span>
        </div>
        <p>
          {mediaRow.alt_en || mediaRow.alt_ar || (
            <em>{mediaT("noAlt")}</em>
          )}
        </p>
      </div>
      <div className="project-gallery-order-controls">
        <button
          aria-label={mediaT("moveUp")}
          className="btn btn-ghost btn-sm"
          disabled={index === 0 || reorderPending}
          onClick={moveUp}
          title={mediaT("moveUp")}
          type="button"
        >
          ↑
        </button>
        <button
          aria-label={mediaT("moveDown")}
          className="btn btn-ghost btn-sm"
          disabled={index === total - 1 || reorderPending}
          onClick={moveDown}
          title={mediaT("moveDown")}
          type="button"
        >
          ↓
        </button>
      </div>
      <div className="project-gallery-item-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setEditing((isEditing) => !isEditing)}
          type="button"
        >
          {editing ? mediaT("cancel") : mediaT("editMeta")}
        </button>
        <DeleteMediaControl
          confirmText={t("gallery.deleteConfirm")}
          mediaId={mediaRow.id}
        />
      </div>
      {editing ? (
        <GalleryMetaForm
          mediaRow={mediaRow}
          onSaved={() => setEditing(false)}
        />
      ) : null}
    </article>
  );
}

function MediaPreview({
  locale,
  mediaRow,
}: Readonly<{
  locale: "en" | "ar";
  mediaRow: WizardMediaItem;
}>) {
  if (mediaRow.type === "video") {
    return (
      <video
        className="project-gallery-thumbnail"
        muted
        preload="none"
        src={mediaRow.publicUrl}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={localizedAlt(mediaRow, locale)}
      className="project-gallery-thumbnail"
      loading="lazy"
      src={mediaRow.publicUrl}
    />
  );
}

function GalleryMetaForm({
  mediaRow,
  onSaved,
}: Readonly<{
  mediaRow: WizardMediaItem;
  onSaved: () => void;
}>) {
  const mediaT = useTranslations("Admin.content.media");
  const { updateMediaRows } = useProjectWizardState();
  const submittedMetaRef = useRef<MediaMetaValues | null>(null);
  const onSavedRef = useRef(onSaved);
  const updateAction = updateProjectMediaMeta.bind(null, mediaRow.id);
  const [state, formAction, pending] = useActionState(
    updateAction,
    idleActionState,
  );

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  useEffect(() => {
    if (state.status !== "success" || !submittedMetaRef.current) return;
    const submittedMeta = submittedMetaRef.current;
    updateMediaRows((currentRows) =>
      currentRows.map((currentRow) =>
        currentRow.id === mediaRow.id
          ? { ...currentRow, ...submittedMeta }
          : currentRow
      ),
    );
    onSavedRef.current();
  }, [mediaRow.id, state, updateMediaRows]);

  function submitMeta(formData: FormData) {
    submittedMetaRef.current = mediaMetaValues(formData);
    formAction(formData);
  }

  return (
    <form action={submitMeta} className="project-gallery-meta-form">
      <div className="content-field-grid">
        <MetaField
          defaultValue={mediaRow.alt_en}
          id={`wizard-gallery-alt-en-${mediaRow.id}`}
          label={mediaT("meta.altEn")}
          name="alt_en"
          placeholder={mediaT("meta.altEnPlaceholder")}
        />
        <MetaField
          defaultValue={mediaRow.alt_ar}
          direction="rtl"
          id={`wizard-gallery-alt-ar-${mediaRow.id}`}
          label={mediaT("meta.altAr")}
          name="alt_ar"
          placeholder={mediaT("meta.altArPlaceholder")}
        />
        <MetaField
          defaultValue={mediaRow.caption_en}
          id={`wizard-gallery-caption-en-${mediaRow.id}`}
          label={mediaT("meta.captionEn")}
          name="caption_en"
        />
        <MetaField
          defaultValue={mediaRow.caption_ar}
          direction="rtl"
          id={`wizard-gallery-caption-ar-${mediaRow.id}`}
          label={mediaT("meta.captionAr")}
          name="caption_ar"
        />
      </div>
      <ActionMessage state={state} />
      <button className="btn btn-primary btn-sm" disabled={pending} type="submit">
        {pending ? mediaT("saving") : mediaT("save")}
      </button>
    </form>
  );
}

function MetaField({
  defaultValue,
  direction = "ltr",
  id,
  label,
  name,
  placeholder,
}: Readonly<{
  defaultValue: string | null;
  direction?: "ltr" | "rtl";
  id: string;
  label: string;
  name: keyof MediaMetaValues;
  placeholder?: string;
}>) {
  return (
    <div className="admin-field" dir={direction}>
      <label htmlFor={id}>{label}</label>
      <input
        defaultValue={defaultValue ?? ""}
        id={id}
        name={name}
        placeholder={placeholder}
        type="text"
      />
    </div>
  );
}

function DeleteMediaControl({
  confirmText,
  mediaId,
}: Readonly<{
  confirmText: string;
  mediaId: string;
}>) {
  const mediaT = useTranslations("Admin.content.media");
  const { updateMediaRows } = useProjectWizardState();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [deleteState, setDeleteState] = useState<MediaActionState>(idleActionState);

  async function deleteMedia() {
    setPending(true);
    const nextState = await deleteProjectMedia(mediaId);
    setPending(false);
    setDeleteState(nextState);
    if (nextState.status !== "error") {
      updateMediaRows((currentRows) =>
        currentRows.filter((mediaRow) => mediaRow.id !== mediaId)
      );
    }
  }

  if (!confirming) {
    return (
      <button
        className="btn btn-ghost btn-sm project-media-delete-button"
        onClick={() => setConfirming(true)}
        type="button"
      >
        {mediaT("delete.button")}
      </button>
    );
  }

  return (
    <div className="project-media-delete-confirm">
      <p>{confirmText}</p>
      <ActionMessage state={deleteState} />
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
          onClick={() => void deleteMedia()}
          type="button"
        >
          {pending ? mediaT("delete.deleting") : mediaT("delete.confirmButton")}
        </button>
      </div>
    </div>
  );
}

function ActionMessage({
  state,
}: Readonly<{
  state: Pick<MediaActionState, "messageKey" | "messageValues" | "status">;
}>) {
  const mediaT = useTranslations("Admin.content.media");
  if (!state.messageKey) return null;
  return (
    <p
      className={state.status === "error" ? "admin-alert" : "admin-success"}
      role={state.status === "error" ? "alert" : "status"}
    >
      {mediaT(state.messageKey, state.messageValues)}
    </p>
  );
}

function wrongDimensionsError(
  preset: ProjectMediaPreset,
  dimensions: MediaDimensions,
): MediaFileError {
  const requirement = PROJECT_MEDIA_PRESETS[preset];
  return {
    key: "errors.wrongDimensions",
    values: {
      requiredWidth: requirement.width,
      requiredHeight: requirement.height,
      actualWidth: dimensions.width,
      actualHeight: dimensions.height,
    },
  };
}

function fileErrorState(fileError: MediaFileError): MediaActionState {
  return {
    status: "error",
    messageKey: fileError.key,
    messageValues: fileError.values,
  };
}

function mediaMetaValues(formData: FormData): MediaMetaValues {
  return {
    alt_en: nullableString(formData.get("alt_en")),
    alt_ar: nullableString(formData.get("alt_ar")),
    caption_en: nullableString(formData.get("caption_en")),
    caption_ar: nullableString(formData.get("caption_ar")),
  };
}

function nullableString(fieldValue: FormDataEntryValue | null) {
  if (typeof fieldValue !== "string") return null;
  return fieldValue.trim() || null;
}

function revokePreviewUrl(previewUrlRef: { current: string | null }) {
  if (!previewUrlRef.current) return;
  URL.revokeObjectURL(previewUrlRef.current);
  previewUrlRef.current = null;
}

function galleryRowsAfterMove(
  galleryRows: WizardMediaItem[],
  mediaId: string,
  offset: number,
) {
  const currentIndex = galleryRows.findIndex((mediaRow) => mediaRow.id === mediaId);
  const nextIndex = currentIndex + offset;
  if (currentIndex < 0 || nextIndex < 0 || nextIndex >= galleryRows.length) {
    return null;
  }
  const nextRows = [...galleryRows];
  [nextRows[currentIndex], nextRows[nextIndex]] = [
    nextRows[nextIndex],
    nextRows[currentIndex],
  ];
  return nextRows;
}

function applyGalleryOrder(
  mediaRows: WizardMediaItem[],
  galleryRows: WizardMediaItem[],
) {
  let galleryIndex = 0;
  return mediaRows.map((mediaRow, sortOrder) => {
    const orderedRow = mediaRow.is_cover
      ? mediaRow
      : galleryRows[galleryIndex++]!;
    return { ...orderedRow, sort_order: sortOrder };
  });
}

// A predicate rather than a plain boolean, so the caller that goes on to print
// the dimensions knows they are there. They are nullable on the row, and a
// verified cover is exactly the case where they are not.
function verifiedCoverDimensions(
  mediaRow: WizardMediaItem,
): mediaRow is WizardMediaItem & { width: number; height: number } {
  if (!mediaRow.width || !mediaRow.height) return false;
  return dimensionsMatchPreset("cover", {
    width: mediaRow.width,
    height: mediaRow.height,
  });
}

function gallerySlot(mediaRow: WizardMediaItem): GalleryPreset | null {
  if (mediaRow.type === "video") return "video";
  if (!mediaRow.width || !mediaRow.height) return null;
  const dimensions = { width: mediaRow.width, height: mediaRow.height };
  if (dimensionsMatchPreset("square", dimensions)) return "square";
  if (dimensionsMatchPreset("wide", dimensions)) return "wide";
  return null;
}

function localizedAlt(mediaRow: WizardMediaItem, locale: "en" | "ar") {
  return locale === "ar"
    ? mediaRow.alt_ar ?? mediaRow.alt_en ?? ""
    : mediaRow.alt_en ?? "";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function mediaDimensionLabel(mediaRow: WizardMediaItem, legacyLabel: string) {
  return mediaRow.width && mediaRow.height
    ? `${mediaRow.width} × ${mediaRow.height}px`
    : legacyLabel;
}
