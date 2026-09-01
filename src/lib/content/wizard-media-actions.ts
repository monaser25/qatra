"use server";

import {
  updateProjectMediaMeta,
  uploadProjectCover,
  uploadProjectMedia,
  type MediaActionState,
} from "@/lib/content/media-actions";
import {
  getProjectMedia,
  type ProjectMediaItem,
} from "@/lib/content/queries";

export type WizardMediaUploadState = MediaActionState & Readonly<{
  mediaRows: ProjectMediaItem[] | null;
}>;

const idleMediaActionState: MediaActionState = {
  status: "idle",
  messageKey: null,
};

export async function uploadProjectCoverForWizard(
  projectId: string,
  _previousState: WizardMediaUploadState,
  formData: FormData,
): Promise<WizardMediaUploadState> {
  const uploadState = await uploadProjectCover(
    projectId,
    idleMediaActionState,
    formData,
  );
  if (uploadState.status === "error") {
    return withMediaRows(uploadState, null);
  }

  let mediaRows = await getProjectMedia(projectId);
  const coverRow = mediaRows.find((mediaRow) => mediaRow.is_cover);
  if (!coverRow || !hasSubmittedAltText(formData)) {
    return withMediaRows(uploadState, mediaRows);
  }

  const metaState = await updateProjectMediaMeta(
    coverRow.id,
    idleMediaActionState,
    formData,
  );
  mediaRows = await getProjectMedia(projectId);
  return withMediaRows(
    metaState.status === "error" ? metaState : uploadState,
    mediaRows,
  );
}

export async function uploadProjectGalleryMediaForWizard(
  projectId: string,
  _previousState: WizardMediaUploadState,
  formData: FormData,
): Promise<WizardMediaUploadState> {
  const uploadState = await uploadProjectMedia(
    projectId,
    idleMediaActionState,
    formData,
  );
  const mediaRows = uploadState.status === "error"
    ? null
    : await getProjectMedia(projectId);
  return withMediaRows(uploadState, mediaRows);
}

function hasSubmittedAltText(formData: FormData) {
  return [formData.get("alt_en"), formData.get("alt_ar")].some(
    (fieldValue) => typeof fieldValue === "string" && fieldValue.trim(),
  );
}

function withMediaRows(
  actionState: MediaActionState,
  mediaRows: ProjectMediaItem[] | null,
): WizardMediaUploadState {
  return { ...actionState, mediaRows };
}
