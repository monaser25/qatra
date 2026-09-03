const COLLECTION_COVER_EXTENSIONS = "png|jpg|webp";

export function buildCollectionCoverStoragePath(
  collectionId: string,
  extension: string,
) {
  return `collections/${collectionId}/${crypto.randomUUID()}.${extension}`;
}

export function collectionCoverStoragePathFromUrl(
  coverUrl: string | null,
  collectionId: string,
) {
  if (!coverUrl) return null;

  try {
    const url = new URL(coverUrl);
    const pathPrefix = `/project-media/collections/${collectionId}/`;
    const pathIndex = url.pathname.indexOf(pathPrefix);
    if (url.protocol !== "https:" || pathIndex === -1) return null;

    const storagePath = url.pathname.slice(pathIndex + "/project-media/".length);
    const filePattern = new RegExp(
      `^collections/${escapeRegularExpression(collectionId)}/[0-9a-f-]{36}\\.(${COLLECTION_COVER_EXTENSIONS})$`,
      "i",
    );
    return filePattern.test(storagePath) ? storagePath : null;
  } catch (error) {
    if (error instanceof TypeError) return null;
    throw error;
  }
}

function escapeRegularExpression(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
