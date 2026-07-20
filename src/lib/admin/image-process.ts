import sharp from "sharp";
import { friendlyImageProcessError } from "@/lib/admin/image-upload-validation";

/** Hero carousel frame — 16:9 center crop trims excess top/bottom (or sides). */
const HERO_ASPECT = 16 / 9;
const HERO_MAX_WIDTH = 2400;
const HERO_JPEG_QUALITY = 85;

export async function processHeroUpload(file: File): Promise<{
  buffer: Buffer;
  contentType: string;
  ext: string;
}> {
  const input = Buffer.from(await file.arrayBuffer());
  const meta = await sharp(input).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  if (width === 0 || height === 0) {
    throw new Error(friendlyImageProcessError("Invalid image dimensions"));
  }

  let cropW = width;
  let cropH = height;
  const currentAspect = width / height;

  if (currentAspect > HERO_ASPECT) {
    cropW = Math.round(height * HERO_ASPECT);
  } else if (currentAspect < HERO_ASPECT) {
    cropH = Math.round(width / HERO_ASPECT);
  }

  const left = Math.max(0, Math.floor((width - cropW) / 2));
  const top = Math.max(0, Math.floor((height - cropH) / 2));

  let pipeline = sharp(input).extract({ left, top, width: cropW, height: cropH });

  if (cropW > HERO_MAX_WIDTH) {
    pipeline = pipeline.resize(HERO_MAX_WIDTH, Math.round(HERO_MAX_WIDTH / HERO_ASPECT), { fit: "fill" });
  }

  const buffer = await pipeline.jpeg({ quality: HERO_JPEG_QUALITY, mozjpeg: true }).toBuffer();
  if (!buffer.length || buffer.length < 128) {
    throw new Error(friendlyImageProcessError("Processed image was empty"));
  }
  return { buffer, contentType: "image/jpeg", ext: "jpg" };
}

const SANITIZE_MAX_WIDTH = 2400;
const SANITIZE_JPEG_QUALITY = 88;

/** Re-encode uploads to strip metadata and polyglot payloads. */
export async function processSanitizedUpload(file: File): Promise<{
  buffer: Buffer;
  contentType: string;
  ext: string;
}> {
  const input = Buffer.from(await file.arrayBuffer());
  const meta = await sharp(input).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;

  if (width === 0 || height === 0) {
    throw new Error(friendlyImageProcessError("Invalid image dimensions"));
  }

  let pipeline = sharp(input);
  if (width > SANITIZE_MAX_WIDTH) {
    pipeline = pipeline.resize(SANITIZE_MAX_WIDTH, undefined, { withoutEnlargement: true });
  }

  const format = meta.format;
  if (format === "png") {
    const buffer = await pipeline.png({ compressionLevel: 9 }).toBuffer();
    return { buffer, contentType: "image/png", ext: "png" };
  }
  if (format === "webp") {
    const buffer = await pipeline.webp({ quality: 85 }).toBuffer();
    return { buffer, contentType: "image/webp", ext: "webp" };
  }
  if (format === "gif") {
    const buffer = await pipeline.gif().toBuffer();
    return { buffer, contentType: "image/gif", ext: "gif" };
  }

  const buffer = await pipeline.jpeg({ quality: SANITIZE_JPEG_QUALITY, mozjpeg: true }).toBuffer();
  if (!buffer.length || buffer.length < 128) {
    throw new Error(friendlyImageProcessError("Processed image was empty"));
  }
  return { buffer, contentType: "image/jpeg", ext: "jpg" };
}
