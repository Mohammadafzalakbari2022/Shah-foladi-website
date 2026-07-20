type StorageBucket = "gallery" | "brand" | "journey";

const UNSUPPORTED_MIMES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
  "image/bmp",
  "image/x-ms-bmp",
  "image/tiff",
  "image/x-tiff",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "application/pdf",
]);

const UNSUPPORTED_EXT = new Set([
  "heic",
  "heif",
  "hif",
  "bmp",
  "tiff",
  "tif",
  "avif",
  "ico",
  "pdf",
  "raw",
  "cr2",
  "nef",
  "arw",
  "dng",
]);

export function mimeFromFileName(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
    case "jpe":
    case "jfif":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "svg":
      return "image/svg+xml";
    default:
      return null;
  }
}

export function allowedUploadTypes(bucket: StorageBucket): string[] {
  return bucket === "brand"
    ? ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]
    : ["image/jpeg", "image/png", "image/webp", "image/gif"];
}

export function unsupportedFormatMessage(name: string, mime: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const normalizedMime = mime.toLowerCase();

  if (UNSUPPORTED_EXT.has(ext) || UNSUPPORTED_MIMES.has(normalizedMime)) {
    return "This file type is not supported. Please upload a JPEG, PNG, WebP, or GIF image (not HEIC/iPhone photos, BMP, or PDF).";
  }

  if (normalizedMime === "application/octet-stream" && !mimeFromFileName(name)) {
    return "Could not detect a supported image type. Save the file as JPEG or PNG and try again.";
  }

  return null;
}

export function resolveUploadContentType(file: File): string {
  const fromName = mimeFromFileName(file.name);
  const fromBrowser = file.type?.trim().toLowerCase() ?? "";
  if (fromBrowser && fromBrowser !== "application/octet-stream") return fromBrowser;
  return fromName ?? fromBrowser;
}

export function validateImageFile(
  file: File,
  bucket: StorageBucket,
): { ok: true; contentType: string } | { ok: false; error: string } {
  const contentType = resolveUploadContentType(file);
  const unsupported = unsupportedFormatMessage(file.name, contentType);
  if (unsupported) return { ok: false, error: unsupported };

  const allowed = allowedUploadTypes(bucket);
  if (!contentType || !allowed.includes(contentType)) {
    return {
      ok: false,
      error:
        bucket === "brand"
          ? "Only JPEG, PNG, WebP, GIF, or SVG images are allowed."
          : "Only JPEG, PNG, WebP, or GIF images are allowed. If this is an iPhone photo (HEIC), export it as JPEG first.",
    };
  }

  return { ok: true, contentType };
}

/** Map sharp / server processing errors to admin-friendly text. */
export function friendlyImageProcessError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("unsupported") || lower.includes("invalid") || lower.includes("corrupt")) {
    return "This image file could not be read. Use a standard JPEG or PNG (not HEIC, RAW, or a corrupted file).";
  }
  if (lower.includes("dimensions")) {
    return "Invalid image dimensions. Try a different photo file.";
  }
  return message;
}
