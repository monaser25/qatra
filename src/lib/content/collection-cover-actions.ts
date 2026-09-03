"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import sharp from "sharp";

import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import {
  buildCollectionCoverStoragePath,
  collectionCoverStoragePathFromUrl,
} from "@/lib/content/collection-cover-storage";
import { PUBLIC_CONTENT_CACHE_TAGS } from "@/lib/content/config";
import {
  PROJECT_MEDIA_PRESETS,
  dimensionsMatchPreset,
} from "@/lib/content/media-rules";
import { createClient } from "@/lib/supabase/server";

export type CollectionCoverActionState = Readonly<{
  status: "idle" | "success" | "error";
  messageKey: string | null;
  messageValues?: Readonly<Record<string, string | number>>;
}>;

const BUCKET = "project-media" as const;
const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MIME_TO_EXTENSION: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export async function uploadCollectionCover(
  collectionId: string,
  _previousState: CollectionCoverActionState,
  formData: FormData,
): Promise<CollectionCoverActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) return errorState("errors.notAuthorized");

  const fileValidation = await validateCoverFile(formData);
  if (!fileValidation.ok) return fileValidation.state;

  const supabase = await createClient();
  const { data: collection, error: collectionError } = await supabase
    .from("project_collections")
    .select("cover_url,slug")
    .eq("id", collectionId)
    .maybeSingle();
  if (collectionError) return errorState("errors.database");
  if (!collection) return errorState("errors.notFound");

  const storagePath = buildCollectionCoverStoragePath(
    collectionId,
    fileValidation.extension,
  );
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, fileValidation.file, {
      contentType: fileValidation.file.type,
      upsert: false,
    });
  if (uploadError) return errorState("errors.upload");

  const publicUrl = supabase.storage.from(BUCKET).getPublicUrl(storagePath).data
    .publicUrl;
  if (!isSecureCoverUrl(publicUrl)) {
    await removeStorageObject(supabase, storagePath);
    return errorState("errors.invalidUrl");
  }

  const { data: updatedCollection, error: updateError } = await supabase
    .from("project_collections")
    .update({
      cover_url: publicUrl,
      cover_alt_en: nullableText(formData.get("cover_alt_en")),
      cover_alt_ar: nullableText(formData.get("cover_alt_ar")),
    })
    .eq("id", collectionId)
    .select("id")
    .maybeSingle();
  if (updateError || !updatedCollection) {
    await removeStorageObject(supabase, storagePath);
    return errorState("errors.database");
  }

  revalidateCollectionPaths(collection.slug);
  const oldStoragePath = collectionCoverStoragePathFromUrl(
    collection.cover_url,
    collectionId,
  );
  if (!oldStoragePath) return successState("success.uploaded");

  const oldObjectRemovalError = await removeStorageObject(supabase, oldStoragePath);
  return oldObjectRemovalError
    ? successState("success.uploadedWithCleanupWarning")
    : successState("success.uploaded");
}

export async function updateCollectionCoverAltText(
  collectionId: string,
  _previousState: CollectionCoverActionState,
  formData: FormData,
): Promise<CollectionCoverActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) return errorState("errors.notAuthorized");

  const supabase = await createClient();
  const { data: collection, error: collectionError } = await supabase
    .from("project_collections")
    .select("cover_url,slug")
    .eq("id", collectionId)
    .maybeSingle();
  if (collectionError) return errorState("errors.database");
  if (!collection?.cover_url) return errorState("errors.noCover");

  const { data: updatedCollection, error: updateError } = await supabase
    .from("project_collections")
    .update({
      cover_alt_en: nullableText(formData.get("cover_alt_en")),
      cover_alt_ar: nullableText(formData.get("cover_alt_ar")),
    })
    .eq("id", collectionId)
    .select("id")
    .maybeSingle();
  if (updateError || !updatedCollection) return errorState("errors.database");

  revalidateCollectionPaths(collection.slug);
  return successState("success.altUpdated");
}

export async function removeCollectionCover(
  collectionId: string,
): Promise<CollectionCoverActionState> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) return errorState("errors.notAuthorized");

  const supabase = await createClient();
  const { data: collection, error: collectionError } = await supabase
    .from("project_collections")
    .select("cover_url,slug")
    .eq("id", collectionId)
    .maybeSingle();
  if (collectionError) return errorState("errors.database");
  if (!collection?.cover_url) return errorState("errors.noCover");

  const { data: updatedCollection, error: updateError } = await supabase
    .from("project_collections")
    .update({ cover_url: null, cover_alt_en: null, cover_alt_ar: null })
    .eq("id", collectionId)
    .select("id")
    .maybeSingle();
  if (updateError || !updatedCollection) return errorState("errors.database");

  revalidateCollectionPaths(collection.slug);
  const storagePath = collectionCoverStoragePathFromUrl(
    collection.cover_url,
    collectionId,
  );
  if (!storagePath) return successState("success.removed");

  const storageRemovalError = await removeStorageObject(supabase, storagePath);
  return storageRemovalError
    ? successState("success.removedWithCleanupWarning")
    : successState("success.removed");
}

function errorState(
  messageKey: string,
  messageValues?: CollectionCoverActionState["messageValues"],
): CollectionCoverActionState {
  return { status: "error", messageKey, messageValues };
}

function successState(messageKey: string): CollectionCoverActionState {
  return { status: "success", messageKey };
}

type CoverFileValidation =
  | { ok: true; file: File; extension: string }
  | { ok: false; state: CollectionCoverActionState };

async function validateCoverFile(formData: FormData): Promise<CoverFileValidation> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, state: errorState("errors.noFile") };
  }
  const extension = MIME_TO_EXTENSION[file.type];
  if (!extension) return { ok: false, state: errorState("errors.unsupportedType") };
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, state: errorState("errors.fileTooLarge") };
  }

  const dimensions = await imageDimensions(file);
  if (!dimensions) {
    return { ok: false, state: errorState("errors.dimensionsUnreadable") };
  }
  if (!dimensionsMatchPreset("cover", dimensions)) {
    return {
      ok: false,
      state: errorState("errors.wrongDimensions", {
        requiredWidth: PROJECT_MEDIA_PRESETS.cover.width,
        requiredHeight: PROJECT_MEDIA_PRESETS.cover.height,
        actualWidth: dimensions.width,
        actualHeight: dimensions.height,
      }),
    };
  }
  return { ok: true, file, extension };
}

async function imageDimensions(file: File) {
  try {
    const metadata = await sharp(await file.arrayBuffer()).metadata();
    if (!metadata.width || !metadata.height) return null;
    return { width: metadata.width, height: metadata.height };
  } catch (error) {
    if (error instanceof Error) return null;
    throw error;
  }
}

function nullableText(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function isSecureCoverUrl(coverUrl: string) {
  return coverUrl.startsWith("https://");
}

async function removeStorageObject(
  supabase: Awaited<ReturnType<typeof createClient>>,
  storagePath: string,
) {
  const { error } = await supabase.storage.from(BUCKET).remove([storagePath]);
  if (error) {
    console.error("[uploadCollectionCover] Storage cleanup failed:", error.message);
  }
  return error;
}

function revalidateCollectionPaths(slug: string) {
  revalidateTag(PUBLIC_CONTENT_CACHE_TAGS.collections, { expire: 0 });
  for (const locale of ["en", "ar"] as const) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/stories`);
    revalidatePath(`/${locale}/stories/${slug}`);
  }
}
