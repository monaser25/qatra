import { describe, expect, it } from "vitest";

import { collectionCoverStoragePathFromUrl } from "@/lib/content/collection-cover-storage";

const collectionId = "c1f5d13b-0ed7-48d6-b418-b0b479f0e0aa";
const objectId = "8dd59d8c-820a-477e-8cd5-3fb1c4ce3126";

describe("collectionCoverStoragePathFromUrl", () => {
  it("returns an uploader-created object in its collection prefix", () => {
    expect(
      collectionCoverStoragePathFromUrl(
        `https://example.supabase.co/storage/v1/object/public/project-media/collections/${collectionId}/${objectId}.webp`,
        collectionId,
      ),
    ).toBe(`collections/${collectionId}/${objectId}.webp`);
  });

  it.each([
    "https://example.com/collections/c1f5d13b-0ed7-48d6-b418-b0b479f0e0aa/cover.jpg",
    "http://example.supabase.co/storage/v1/object/public/project-media/collections/c1f5d13b-0ed7-48d6-b418-b0b479f0e0aa/8dd59d8c-820a-477e-8cd5-3fb1c4ce3126.jpg",
    "https://example.supabase.co/storage/v1/object/public/project-media/collections/another-collection/8dd59d8c-820a-477e-8cd5-3fb1c4ce3126.jpg",
  ])("does not return an arbitrary cover URL: %s", (coverUrl) => {
    expect(collectionCoverStoragePathFromUrl(coverUrl, collectionId)).toBeNull();
  });
});
