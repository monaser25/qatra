export const PROJECT_MEDIA_PRESETS = {
  cover: {
    width: 1600,
    height: 1200,
    accepts: "image",
  },
  square: {
    width: 1200,
    height: 1200,
    accepts: "image",
  },
  wide: {
    width: 1600,
    height: 700,
    accepts: "image",
  },
  video: {
    width: 1920,
    height: 1080,
    accepts: "video",
  },
} as const;

export type ProjectMediaPreset = keyof typeof PROJECT_MEDIA_PRESETS;
export type ProjectMediaKind = "image" | "video";

export type MediaDimensions = Readonly<{
  width: number;
  height: number;
}>;

type MediaLayoutItem = Readonly<{
  type: "image" | "video" | "document";
  width: number | null;
  height: number | null;
}>;

export function isProjectMediaPreset(value: string): value is ProjectMediaPreset {
  return Object.hasOwn(PROJECT_MEDIA_PRESETS, value);
}

export function dimensionsMatchPreset(
  preset: ProjectMediaPreset,
  dimensions: MediaDimensions,
) {
  const requirement = PROJECT_MEDIA_PRESETS[preset];
  return (
    dimensions.width === requirement.width &&
    dimensions.height === requirement.height
  );
}

export function mediaKindMatchesPreset(
  preset: ProjectMediaPreset,
  mediaKind: ProjectMediaKind,
) {
  return PROJECT_MEDIA_PRESETS[preset].accepts === mediaKind;
}

export function isWideMedia(mediaItem: MediaLayoutItem, index: number) {
  if (mediaItem.type === "video") return true;
  if (mediaItem.width && mediaItem.height) {
    return mediaItem.width / mediaItem.height >= 1.8;
  }
  return index % 3 === 2;
}
