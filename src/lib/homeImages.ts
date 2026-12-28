// Pictures for the homepage editor: a chosen file is held in the draft with a
// local preview, and only shrunk and uploaded when the section is saved.
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getFirebaseStorage } from "./firebase";
import type { SiteImage } from "./homeContent";

/** A picture chosen but not uploaded yet: `url` is a local preview. */
export type DraftImage = SiteImage & { file?: File };

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_MB = 15;

const MAX_EDGE = 1600;
const FOLDER = "homepage";

export function isDraftImage(value: unknown): value is DraftImage {
  return typeof value === "object" && value !== null && "url" in value && "path" in value;
}

/** Shrink to at most 1600px. WebP keeps transparent backgrounds; browsers that
 *  can't write WebP hand back a PNG, which is used only if it's smaller. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85));

  let blob = await encode("image/webp");
  if (blob && blob.type !== "image/webp" && file.type === "image/jpeg") blob = await encode("image/jpeg");
  return blob && blob.size < file.size ? blob : file;
}

export async function uploadHomeImage(section: string, file: File): Promise<SiteImage> {
  const blob = await shrink(file);
  const path = `${FOLDER}/${section}-${crypto.randomUUID()}`;
  const target = ref(getFirebaseStorage(), path);
  await uploadBytes(target, blob, {
    contentType: blob.type,
    // Every upload gets a new path, so browsers may keep it forever.
    cacheControl: "public, max-age=31536000, immutable",
  });
  return { url: await getDownloadURL(target), path };
}

/** Best effort — a leftover file is harmless, a failed save isn't. */
export async function deleteHomeImages(paths: string[]): Promise<void> {
  await Promise.all(
    paths
      .filter((p) => p.startsWith(`${FOLDER}/`))
      .map((p) => deleteObject(ref(getFirebaseStorage(), p)).catch(() => {}))
  );
}
