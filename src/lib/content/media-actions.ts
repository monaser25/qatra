"use server";

import { revalidatePath } from "next/cache";
import sharp from "sharp";

import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import {
  PROJECT_MEDIA_PRESETS,
  dimensionsMatchPreset,
  isProjectMediaPreset,
  mediaKindMatchesPreset,
  type MediaDimensions,
  type ProjectMediaKind,
  type ProjectMediaPreset,
} from "@/lib/content/media-rules";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MediaInsert = Database["public"]["Tables"]["project_media"]["Insert"];
type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export type MediaActionState = Readonly<{
  status: "idle" | "success" | "error";
  messageKey: string | null;
  messageValues?: Readonly<Record<string, string | number>>;
}>;

export type ProjectMediaRow = Database["public"]["Tables"]["project_media"]["Row"];

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BUCKET = "project-media" as const;

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "video/mp4",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "video/mp4": "mp4",
};

const MIME_TO_MEDIA_TYPE: Record<string, ProjectMediaKind> = {
  "image/png": "image",
  "image/jpeg": "image",
  "image/webp": "image",
  "video/mp4": "video",
};

const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

const LOCALES = ["en", "ar"] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mediaActionError(
  messageKey: string,
  messageValues?: MediaActionState["messageValues"],
): MediaActionState {
  return { status: "error", messageKey, messageValues };
}

function mediaActionSuccess(messageKey: string): MediaActionState {
  return { status: "success", messageKey };
}

function revalidateProjectPaths(slug: string) {
  for (const locale of LOCALES) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/work/${slug}`);
    revalidatePath(`/${locale}/portfolio`);
  }
}

type ValidatedMediaFile =
  | {
      ok: true;
      file: File;
      ext: string;
      mediaType: ProjectMediaKind;
      dimensions: MediaDimensions;
      preset: ProjectMediaPreset;
    }
  | {
      ok: false;
      state: MediaActionState;
    };

async function validateMediaFile(
  formData: FormData,
  requiredPreset?: ProjectMediaPreset,
): Promise<ValidatedMediaFile> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, state: mediaActionError("errors.noFile") };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      state: mediaActionError("errors.unsupportedType"),
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, state: mediaActionError("errors.fileTooLarge") };
  }

  const presetValue = requiredPreset ?? nullableStr(formData.get("preset"));
  if (!presetValue || !isProjectMediaPreset(presetValue)) {
    return { ok: false, state: mediaActionError("errors.presetRequired") };
  }

  const mediaType = MIME_TO_MEDIA_TYPE[file.type];
  if (!mediaKindMatchesPreset(presetValue, mediaType)) {
    return { ok: false, state: mediaActionError("errors.typeMismatch") };
  }

  const dimensions = await mediaDimensions(file, mediaType, formData);
  if (!dimensions) {
    return {
      ok: false,
      state: mediaActionError("errors.dimensionsUnreadable"),
    };
  }
  if (!dimensionsMatchPreset(presetValue, dimensions)) {
    const requirement = PROJECT_MEDIA_PRESETS[presetValue];
    return {
      ok: false,
      state: mediaActionError("errors.wrongDimensions", {
        requiredWidth: requirement.width,
        requiredHeight: requirement.height,
        actualWidth: dimensions.width,
        actualHeight: dimensions.height,
      }),
    };
  }

  return {
    ok: true,
    file,
    ext: MIME_TO_EXT[file.type],
    mediaType,
    dimensions,
    preset: presetValue,
  };
}

function buildStoragePath(projectId: string, ext: string) {
  return `projects/${projectId}/${crypto.randomUUID()}.${ext}`;
}

async function getNextSortOrder(
  supabase: SupabaseClient,
  projectId: string,
) {
  const { data: maxRow, error } = await supabase
    .from("project_media")
    .select("sort_order")
    .eq("project_id", projectId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  return {
    sortOrder: maxRow ? maxRow.sort_order + 1 : 0,
    error,
  };
}

async function cleanupUploadedMedia(
  supabase: SupabaseClient,
  storagePath: string,
  mediaId?: string,
) {
  if (mediaId) {
    const { error } = await supabase
      .from("project_media")
      .delete()
      .eq("id", mediaId);
    if (error) {
      console.error("[cleanupUploadedMedia] Row cleanup failed:", error.message);
    }
  }

  const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);
  if (error) {
    console.error("[cleanupUploadedMedia] Storage cleanup failed:", error.message);
  }
}

// ---------------------------------------------------------------------------
// A. uploadProjectMedia
// ---------------------------------------------------------------------------

/**
 * Upload a media file for a project.
 *
 * Order of operations:
 *   1. Auth check (canManageContent)
 *   2. Validate file (mime, size, dimensions, placement)
 *   3. Build a UUID-based storage path (path-traversal safe — no client filename)
 *   4. Upload to bucket via the user's session (storage RLS applies)
 *   5. Insert project_media row; if this fails → best-effort delete the object
 *   6. If this is the first media → set projects.cover_media_id
 *   7. Revalidate public pages
 */
export async function uploadProjectMedia(
  projectId: string,
  _prevState: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  const validation = await validateMediaFile(formData);
  if (!validation.ok) {
    return validation.state;
  }

  const { file, ext, mediaType, dimensions, preset: presetValue } = validation;
  const storagePath = buildStoragePath(projectId, ext);
  const supabase = await createClient();

  // Upload to storage using the user's JWT (storage RLS enforced).
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return mediaActionError("errors.upload");
  }

  const { data: currentCover, error: coverLookupError } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId)
    .eq("is_cover", true)
    .maybeSingle();

  if (coverLookupError) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return mediaActionError("errors.database");
  }

  const { sortOrder: nextSortOrder, error: sortLookupError } =
    await getNextSortOrder(supabase, projectId);

  if (sortLookupError) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return mediaActionError("errors.database");
  }

  const isCover = presetValue === "cover";

  if (isCover && currentCover) {
    const { error: clearCoverError } = await supabase
      .from("project_media")
      .update({ is_cover: false })
      .eq("project_id", projectId)
      .eq("is_cover", true);
    if (clearCoverError) {
      await supabase.storage.from(BUCKET).remove([storagePath]);
      return mediaActionError("errors.database");
    }
  }

  const insertRow: MediaInsert = {
    project_id: projectId,
    type: mediaType,
    storage_path: storagePath,
    mime_type: file.type,
    size_bytes: file.size,
    width: dimensions.width,
    height: dimensions.height,
    sort_order: nextSortOrder,
    is_cover: isCover,
  };

  const { data: insertedMedia, error: insertError } = await supabase
    .from("project_media")
    .insert(insertRow)
    .select("id")
    .single();

  if (insertError) {
    await supabase.storage.from(BUCKET).remove([storagePath]);
    if (currentCover) {
      await supabase
        .from("project_media")
        .update({ is_cover: true })
        .eq("id", currentCover.id);
    }
    return mediaActionError("errors.database");
  }

  if (isCover && insertedMedia?.id) {
    const { error: projectCoverError } = await supabase
      .from("projects")
      .update({ cover_media_id: insertedMedia.id })
      .eq("id", projectId);
    if (projectCoverError) {
      await supabase
        .from("project_media")
        .update({ is_cover: false })
        .eq("id", insertedMedia.id);
      await restoreProjectCover(projectId, currentCover?.id ?? null, supabase);
      return mediaActionError("errors.coverUpdate");
    }
  }

  await revalidateForProject(projectId, supabase);

  return mediaActionSuccess("success.uploaded");
}

// ---------------------------------------------------------------------------
// A2. uploadProjectCover
// ---------------------------------------------------------------------------

/**
 * Upload a verified cover image and make it the project cover.
 *
 * The new row starts as non-cover. If any later database step fails, the new
 * row and storage object are removed and the previous cover is restored.
 */
export async function uploadProjectCover(
  projectId: string,
  _prevState: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  const validation = await validateMediaFile(formData, "cover");
  if (!validation.ok) {
    return validation.state;
  }

  const { file, ext, mediaType, dimensions } = validation;
  const storagePath = buildStoragePath(projectId, ext);
  const supabase = await createClient();
  const [currentCoverResponse, sortOrderResponse] = await Promise.all([
    supabase
      .from("project_media")
      .select("id")
      .eq("project_id", projectId)
      .eq("is_cover", true)
      .maybeSingle(),
    getNextSortOrder(supabase, projectId),
  ]);
  const { data: currentCover, error: coverLookupError } = currentCoverResponse;
  const { sortOrder: nextSortOrder, error: sortLookupError } =
    sortOrderResponse;

  if (coverLookupError || sortLookupError) {
    return mediaActionError("errors.database");
  }

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return mediaActionError("errors.upload");
  }

  const insertRow: MediaInsert = {
    project_id: projectId,
    type: mediaType,
    storage_path: storagePath,
    mime_type: file.type,
    size_bytes: file.size,
    width: dimensions.width,
    height: dimensions.height,
    sort_order: nextSortOrder,
    is_cover: false,
  };

  const { data: insertedMedia, error: insertError } = await supabase
    .from("project_media")
    .insert(insertRow)
    .select("id")
    .single();

  if (insertError || !insertedMedia?.id) {
    await cleanupUploadedMedia(supabase, storagePath);
    return mediaActionError("errors.database");
  }

  const mediaId = insertedMedia.id;
  const previousCoverId = currentCover?.id ?? null;
  const { error: clearError } = await supabase
    .from("project_media")
    .update({ is_cover: false })
    .eq("project_id", projectId)
    .eq("is_cover", true);

  if (clearError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    return mediaActionError("errors.coverUpdate");
  }

  const { error: setError } = await supabase
    .from("project_media")
    .update({ is_cover: true })
    .eq("id", mediaId)
    .eq("project_id", projectId);

  if (setError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    await restoreProjectCover(projectId, previousCoverId, supabase);
    return mediaActionError("errors.coverUpdate");
  }

  const { error: projectError } = await supabase
    .from("projects")
    .update({ cover_media_id: mediaId })
    .eq("id", projectId);

  if (projectError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    await restoreProjectCover(projectId, previousCoverId, supabase);
    return mediaActionError("errors.coverUpdate");
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("success.uploaded");
}

// ---------------------------------------------------------------------------
// B. updateProjectMediaMeta
// ---------------------------------------------------------------------------

/**
 * Edit alt text and captions for a media item.
 */
export async function updateProjectMediaMeta(
  mediaId: string,
  _prevState: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  const supabase = await createClient();

  const altEn = nullableStr(formData.get("alt_en"));
  const altAr = nullableStr(formData.get("alt_ar"));
  const captionEn = nullableStr(formData.get("caption_en"));
  const captionAr = nullableStr(formData.get("caption_ar"));

  const { data: row, error } = await supabase
    .from("project_media")
    .update({ alt_en: altEn, alt_ar: altAr, caption_en: captionEn, caption_ar: captionAr })
    .eq("id", mediaId)
    .select("project_id")
    .single();

  if (error) {
    return mediaActionError("errors.database");
  }

  await revalidateForProject(row.project_id, supabase);
  return mediaActionSuccess("success.updated");
}

// ---------------------------------------------------------------------------
// C. setProjectMediaCover
// ---------------------------------------------------------------------------

/**
 * Set a media item as the cover for its project.
 *
 * To avoid violating the UNIQUE partial index on (project_id) WHERE is_cover,
 * we CLEAR the old cover first, THEN set the new one.
 */
export async function setProjectMediaCover(
  projectId: string,
  mediaId: string,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  const supabase = await createClient();
  const [selectedMediaResponse, currentCoverResponse] = await Promise.all([
    supabase
      .from("project_media")
      .select("id,type,width,height")
      .eq("id", mediaId)
      .eq("project_id", projectId)
      .maybeSingle(),
    supabase
      .from("project_media")
      .select("id")
      .eq("project_id", projectId)
      .eq("is_cover", true)
      .maybeSingle(),
  ]);
  const { data: selectedMedia, error: selectedMediaError } = selectedMediaResponse;
  const { data: currentCover, error: currentCoverError } = currentCoverResponse;

  if (selectedMediaError || currentCoverError) {
    return mediaActionError("errors.database");
  }
  if (!selectedMedia) {
    return mediaActionError("errors.notFound");
  }
  if (selectedMedia.type !== "image") {
    return mediaActionError("errors.coverImageOnly");
  }
  if (
    selectedMedia.width !== PROJECT_MEDIA_PRESETS.cover.width ||
    selectedMedia.height !== PROJECT_MEDIA_PRESETS.cover.height
  ) {
    return mediaActionError("errors.coverDimensions", {
      width: PROJECT_MEDIA_PRESETS.cover.width,
      height: PROJECT_MEDIA_PRESETS.cover.height,
    });
  }

  // Step 1: clear is_cover on ALL media for this project.
  const { error: clearError } = await supabase
    .from("project_media")
    .update({ is_cover: false })
    .eq("project_id", projectId)
    .eq("is_cover", true);

  if (clearError) {
    return mediaActionError("errors.coverUpdate");
  }

  // Step 2: set is_cover on the chosen media.
  const { error: setError } = await supabase
    .from("project_media")
    .update({ is_cover: true })
    .eq("id", mediaId)
    .eq("project_id", projectId); // safety: ensure it belongs to this project

  if (setError) {
    await restoreProjectCover(projectId, currentCover?.id ?? null, supabase);
    return mediaActionError("errors.coverUpdate");
  }

  // Step 3: mirror to projects.cover_media_id.
  const { error: projectError } = await supabase
    .from("projects")
    .update({ cover_media_id: mediaId })
    .eq("id", projectId);

  if (projectError) {
    await supabase
      .from("project_media")
      .update({ is_cover: false })
      .eq("id", mediaId);
    await restoreProjectCover(projectId, currentCover?.id ?? null, supabase);
    return mediaActionError("errors.coverUpdate");
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("success.coverUpdated");
}

// ---------------------------------------------------------------------------
// D. reorderProjectMedia
// ---------------------------------------------------------------------------

/**
 * Reorder project media by accepting a new ordered list of IDs.
 * Each item's sort_order is set to its index in the array.
 */
export async function reorderProjectMedia(
  projectId: string,
  orderedIds: string[],
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  if (!orderedIds.length) {
    return mediaActionError("errors.noMediaIds");
  }

  const supabase = await createClient();

  // Validate that all provided IDs belong to this project.
  const { data: existing, error: fetchError } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId);

  if (fetchError) {
    return mediaActionError("errors.database");
  }

  const existingIds = new Set((existing ?? []).map((r) => r.id));
  const submittedIds = new Set(orderedIds);
  const isCompleteProjectMediaList =
    submittedIds.size === existingIds.size &&
    orderedIds.length === existingIds.size &&
    orderedIds.every((id) => existingIds.has(id));
  if (!isCompleteProjectMediaList) {
    return mediaActionError("errors.foreignMedia");
  }

  // Update sort_order for each item.
  const updates = orderedIds.map((id, index) =>
    supabase
      .from("project_media")
      .update({ sort_order: index })
      .eq("id", id)
      .eq("project_id", projectId),
  );

  const results = await Promise.all(updates);
  const firstError = results.find((r) => r.error)?.error;
  if (firstError) {
    return mediaActionError("errors.reorder");
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("success.orderSaved");
}

// ---------------------------------------------------------------------------
// E. deleteProjectMedia
// ---------------------------------------------------------------------------

/**
 * Delete a media item.
 *
 * Order of operations (chosen to minimise orphaned storage objects):
 *   1. Look up the storage_path from the DB row.
 *   2. Delete the DB row (FK ON DELETE SET NULL auto-clears cover_media_id).
 *   3. Delete the storage object.  If this fails → report a non-fatal warning
 *      (the DB row is gone and won't surface to users; the orphaned object can
 *      be cleaned up manually).
 *
 * Rationale for DB-first ordering: deleting the DB row first ensures the
 * media is no longer visible (RLS) even if the storage delete fails.
 */
export async function deleteProjectMedia(
  mediaId: string,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("errors.notAuthorized");
  }

  const supabase = await createClient();

  // Fetch storage_path and project_id before deleting.
  const { data: row, error: fetchError } = await supabase
    .from("project_media")
    .select("storage_path,project_id")
    .eq("id", mediaId)
    .maybeSingle();

  if (fetchError) {
    return mediaActionError("errors.database");
  }
  if (!row) {
    return mediaActionError("errors.notFound");
  }

  const { storage_path: storagePath, project_id: projectId } = row;

  // Delete the DB row first.
  const { error: deleteError } = await supabase
    .from("project_media")
    .delete()
    .eq("id", mediaId);

  if (deleteError) {
    return mediaActionError("errors.delete");
  }

  // Remove the storage object; non-fatal on failure.
  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([storagePath]);

  await revalidateForProject(projectId, supabase);

  if (storageError) {
    console.error("[deleteProjectMedia] Storage cleanup failed:", storageError.message);
    return mediaActionSuccess("success.deletedWithWarning");
  }

  return mediaActionSuccess("success.deleted");
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function nullableStr(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

async function mediaDimensions(
  file: File,
  mediaKind: ProjectMediaKind,
  formData: FormData,
): Promise<MediaDimensions | null> {
  if (mediaKind === "video") {
    return submittedMediaDimensions(formData);
  }

  try {
    const metadata = await sharp(await file.arrayBuffer()).metadata();
    if (!metadata.width || !metadata.height) return null;
    return { width: metadata.width, height: metadata.height };
  } catch (error) {
    if (error instanceof Error) return null;
    throw error;
  }
}

function submittedMediaDimensions(formData: FormData): MediaDimensions | null {
  const width = positiveInteger(formData.get("width"));
  const height = positiveInteger(formData.get("height"));
  return width && height ? { width, height } : null;
}

function positiveInteger(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const parsedValue = Number(value);
  return Number.isSafeInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : null;
}

async function restoreProjectCover(
  projectId: string,
  coverMediaId: string | null,
  supabase: SupabaseClient,
) {
  let mediaError = null;
  if (coverMediaId) {
    const { error } = await supabase
      .from("project_media")
      .update({ is_cover: true })
      .eq("id", coverMediaId)
      .eq("project_id", projectId);
    mediaError = error;
  }

  const { error: projectError } = await supabase
    .from("projects")
    .update({ cover_media_id: coverMediaId })
    .eq("id", projectId);

  if (mediaError || projectError) {
    console.error(
      "[restoreProjectCover] Cover rollback failed:",
      mediaError?.message ?? projectError?.message,
    );
  }
}

/**
 * Fetch the project slug and revalidate its public ISR paths.
 * Uses the same supabase client so no extra auth overhead.
 */
async function revalidateForProject(
  projectId: string,
  supabase: SupabaseClient,
) {
  const { data: project } = await supabase
    .from("projects")
    .select("slug")
    .eq("id", projectId)
    .maybeSingle();

  if (project?.slug) {
    revalidateProjectPaths(project.slug);
  }
}
