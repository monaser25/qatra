import type {
  MediaDimensions,
  ProjectMediaKind,
} from "@/lib/content/media-rules";

export function browserMediaDimensions(
  file: File,
  mediaKind: ProjectMediaKind,
): Promise<MediaDimensions | null> {
  const objectUrl = URL.createObjectURL(file);
  return mediaKind === "image"
    ? imageDimensions(objectUrl)
    : videoDimensions(objectUrl);
}

function imageDimensions(objectUrl: string): Promise<MediaDimensions | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    image.src = objectUrl;
  });
}

function videoDimensions(objectUrl: string): Promise<MediaDimensions | null> {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: video.videoWidth, height: video.videoHeight });
    };
    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    video.preload = "metadata";
    video.src = objectUrl;
  });
}
