"use server";

import { revalidatePath } from "next/cache";

import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type MediaType = Database["public"]["Enums"]["media_type"];
type MediaInsert = Database["public"]["Tables"]["project_media"]["Insert"];
type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export type MediaActionState = Readonly<{
  status: "idle" | "success" | "error";
  message: string | null;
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

const MIME_TO_MEDIA_TYPE: Record<string, MediaType> = {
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

function mediaActionError(message: string): MediaActionState {
  return { status: "error", message };
}

function mediaActionSuccess(message: string): MediaActionState {
  return { status: "success", message };
}

function revalidateProjectPaths(slug: string) {
  // Revalidate admin (force-dynamic — no-op but safe) and public ISR pages.
  for (const locale of LOCALES) {
    revalidatePath(`/${locale}/work/${slug}`);
    revalidatePath(`/${locale}/portfolio`);
  }
}

type ValidatedMediaFile =
  | {
      ok: true;
      file: File;
      ext: string;
      mediaType: MediaType;
    }
  | {
      ok: false;
      state: MediaActionState;
    };

function validateMediaFile(formData: FormData): ValidatedMediaFile {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, state: mediaActionError("No file provided.") };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      ok: false,
      state: mediaActionError(
        "Unsupported file type. Allowed: PNG, JPEG, WebP, MP4.",
      ),
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, state: mediaActionError("File exceeds 50 MB limit.") };
  }

  return {
    ok: true,
    file,
    ext: MIME_TO_EXT[file.type],
    mediaType: MIME_TO_MEDIA_TYPE[file.type],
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
    await supabase.from("project_media").delete().eq("id", mediaId);
  }

  await supabase.storage.from(BUCKET).remove([storagePath]);
}

async function restorePreviousCover(
  supabase: SupabaseClient,
  projectId: string,
  previousCoverId: string | null,
) {
  if (previousCoverId) {
    await supabase
      .from("project_media")
      .update({ is_cover: true })
      .eq("id", previousCoverId)
      .eq("project_id", projectId);
  }

  await supabase
    .from("projects")
    .update({ cover_media_id: previousCoverId })
    .eq("id", projectId);
}

// ---------------------------------------------------------------------------
// A. uploadProjectMedia
// ---------------------------------------------------------------------------

/**
 * Upload a media file for a project.
 *
 * Order of operations:
 *   1. Auth check (canManageContent)
 *   2. Validate file (mime, size, presence)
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
    return mediaActionError("Not authorized.");
  }

  const validation = validateMediaFile(formData);
  if (!validation.ok) {
    return validation.state;
  }

  const { file, ext, mediaType } = validation;
  const storagePath = buildStoragePath(projectId, ext);

  const supabase = await createClient();

  // Upload to storage using the user's JWT (storage RLS enforced).
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return mediaActionError(`Upload failed: ${uploadError.message}`);
  }

  // Check whether the project currently has any media (to determine first-media cover logic).
  const { count: existingCount, error: countError } = await supabase
    .from("project_media")
    .select("id", { count: "exact", head: true })
    .eq("project_id", projectId);

  if (countError) {
    // Non-fatal; we just won't auto-set cover.
  }

  const isFirstMedia = (existingCount ?? 1) === 0;

  // Determine next sort_order.
  const { sortOrder: nextSortOrder } = await getNextSortOrder(
    supabase,
    projectId,
  );

  // If is_cover=true on this insert, clear any existing cover first to avoid
  // violating the unique partial index (project_id) WHERE is_cover.
  if (isFirstMedia) {
    await supabase
      .from("project_media")
      .update({ is_cover: false })
      .eq("project_id", projectId)
      .eq("is_cover", true);
  }

  const insertRow: MediaInsert = {
    project_id: projectId,
    type: mediaType,
    storage_path: storagePath,
    mime_type: file.type,
    size_bytes: file.size,
    sort_order: nextSortOrder,
    is_cover: isFirstMedia,
  };

  const { data: insertedMedia, error: insertError } = await supabase
    .from("project_media")
    .insert(insertRow)
    .select("id")
    .single();

  if (insertError) {
    // Rollback: best-effort delete the uploaded storage object.
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return mediaActionError(`Database error: ${insertError.message}`);
  }

  // Mirror cover_media_id on projects if this is the first media.
  if (isFirstMedia && insertedMedia?.id) {
    await supabase
      .from("projects")
      .update({ cover_media_id: insertedMedia.id })
      .eq("id", projectId);
  }

  // Revalidate public pages for this project's slug.
  await revalidateForProject(projectId, supabase);

  return mediaActionSuccess("Media uploaded successfully.");
}

// ---------------------------------------------------------------------------
// A2. uploadProjectCover
// ---------------------------------------------------------------------------

/**
 * Upload a media file and make it the project cover in one gated server action.
 *
 * The new row is inserted first as non-cover, then the previous cover is cleared,
 * the new row is marked as cover, and projects.cover_media_id is mirrored. If a
 * DB step after upload fails, the newly uploaded object and row are removed on a
 * best-effort basis, and the previous cover flag is restored when possible.
 */
export async function uploadProjectCover(
  projectId: string,
  _prevState: MediaActionState,
  formData: FormData,
): Promise<MediaActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return mediaActionError("Not authorized.");
  }

  const validation = validateMediaFile(formData);
  if (!validation.ok) {
    return validation.state;
  }

  const { file, ext, mediaType } = validation;
  const storagePath = buildStoragePath(projectId, ext);
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return mediaActionError(`Upload failed: ${uploadError.message}`);
  }

  const {
    sortOrder: nextSortOrder,
    error: sortOrderError,
  } = await getNextSortOrder(supabase, projectId);

  if (sortOrderError) {
    await cleanupUploadedMedia(supabase, storagePath);
    return mediaActionError(
      `Failed to determine media order: ${sortOrderError.message}`,
    );
  }

  const insertRow: MediaInsert = {
    project_id: projectId,
    type: mediaType,
    storage_path: storagePath,
    mime_type: file.type,
    size_bytes: file.size,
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
    return mediaActionError(
      `Database error: ${insertError?.message ?? "Media row was not returned."}`,
    );
  }

  const mediaId = insertedMedia.id;
  const { data: previousCover, error: previousCoverError } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId)
    .eq("is_cover", true)
    .maybeSingle();

  if (previousCoverError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    return mediaActionError(
      `Failed to read old cover: ${previousCoverError.message}`,
    );
  }

  const previousCoverId = previousCover?.id ?? null;

  const { error: clearError } = await supabase
    .from("project_media")
    .update({ is_cover: false })
    .eq("project_id", projectId)
    .eq("is_cover", true);

  if (clearError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    return mediaActionError(`Failed to clear old cover: ${clearError.message}`);
  }

  const { error: setError } = await supabase
    .from("project_media")
    .update({ is_cover: true })
    .eq("id", mediaId)
    .eq("project_id", projectId);

  if (setError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    await restorePreviousCover(supabase, projectId, previousCoverId);
    return mediaActionError(`Failed to set new cover: ${setError.message}`);
  }

  const { error: projectError } = await supabase
    .from("projects")
    .update({ cover_media_id: mediaId })
    .eq("id", projectId);

  if (projectError) {
    await cleanupUploadedMedia(supabase, storagePath, mediaId);
    await restorePreviousCover(supabase, projectId, previousCoverId);
    return mediaActionError(
      `Cover set in media table but projects.cover_media_id update failed: ${projectError.message}`,
    );
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("Cover uploaded successfully.");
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
    return mediaActionError("Not authorized.");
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
    return mediaActionError(`Database error: ${error.message}`);
  }

  await revalidateForProject(row.project_id, supabase);
  return mediaActionSuccess("Media updated.");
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
    return mediaActionError("Not authorized.");
  }

  const supabase = await createClient();

  // Step 1: clear is_cover on ALL media for this project.
  const { error: clearError } = await supabase
    .from("project_media")
    .update({ is_cover: false })
    .eq("project_id", projectId)
    .eq("is_cover", true);

  if (clearError) {
    return mediaActionError(`Failed to clear old cover: ${clearError.message}`);
  }

  // Step 2: set is_cover on the chosen media.
  const { error: setError } = await supabase
    .from("project_media")
    .update({ is_cover: true })
    .eq("id", mediaId)
    .eq("project_id", projectId); // safety: ensure it belongs to this project

  if (setError) {
    return mediaActionError(`Failed to set new cover: ${setError.message}`);
  }

  // Step 3: mirror to projects.cover_media_id.
  const { error: projectError } = await supabase
    .from("projects")
    .update({ cover_media_id: mediaId })
    .eq("id", projectId);

  if (projectError) {
    return mediaActionError(
      `Cover set in media table but projects.cover_media_id update failed: ${projectError.message}`,
    );
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("Cover updated.");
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
    return mediaActionError("Not authorized.");
  }

  if (!orderedIds.length) {
    return mediaActionError("No media IDs provided.");
  }

  const supabase = await createClient();

  // Validate that all provided IDs belong to this project.
  const { data: existing, error: fetchError } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId);

  if (fetchError) {
    return mediaActionError(`Fetch error: ${fetchError.message}`);
  }

  const existingIds = new Set((existing ?? []).map((r) => r.id));
  const allBelong = orderedIds.every((id) => existingIds.has(id));
  if (!allBelong) {
    return mediaActionError("One or more IDs do not belong to this project.");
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
    return mediaActionError(`Reorder error: ${firstError.message}`);
  }

  await revalidateForProject(projectId, supabase);
  return mediaActionSuccess("Order saved.");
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
    return mediaActionError("Not authorized.");
  }

  const supabase = await createClient();

  // Fetch storage_path and project_id before deleting.
  const { data: row, error: fetchError } = await supabase
    .from("project_media")
    .select("storage_path, project_id")
    .eq("id", mediaId)
    .maybeSingle();

  if (fetchError) {
    return mediaActionError(`Fetch error: ${fetchError.message}`);
  }
  if (!row) {
    return mediaActionError("Media item not found.");
  }

  const { storage_path: storagePath, project_id: projectId } = row;

  // Delete the DB row first.
  const { error: deleteError } = await supabase
    .from("project_media")
    .delete()
    .eq("id", mediaId);

  if (deleteError) {
    return mediaActionError(`Delete error: ${deleteError.message}`);
  }

  // Remove the storage object; non-fatal on failure.
  const { error: storageError } = await supabase.storage
    .from(BUCKET)
    .remove([storagePath]);

  await revalidateForProject(projectId, supabase);

  if (storageError) {
    return mediaActionSuccess(
      `Media deleted. Warning: storage object may be orphaned (${storageError.message}). Contact your admin to clean up ${storagePath}.`,
    );
  }

  return mediaActionSuccess("Media deleted.");
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function nullableStr(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

/**
 * Fetch the project slug and revalidate its public ISR paths.
 * Uses the same supabase client so no extra auth overhead.
 */
async function revalidateForProject(
  projectId: string,
  supabase: Awaited<ReturnType<typeof createClient>>,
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
