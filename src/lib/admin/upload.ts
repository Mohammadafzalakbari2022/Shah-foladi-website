import { requireAdmin } from "@/lib/admin/auth";
import { processHeroUpload } from "@/lib/admin/image-process";
import type { SupabaseClient } from "@supabase/supabase-js";

export type StorageBucket = "gallery" | "brand" | "journey";

const MAX_BYTES = 20 * 1024 * 1024;

function mimeFromName(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "jpg":
    case "jpeg":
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

function allowedTypes(bucket: StorageBucket) {
  return bucket === "brand"
    ? ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]
    : ["image/jpeg", "image/png", "image/webp", "image/gif"];
}

export async function uploadToBucket(
  supabase: SupabaseClient,
  file: File,
  bucket: StorageBucket,
) {
  if (!file || file.size === 0) {
    return { ok: false as const, error: "No file selected" };
  }

  if (file.size > MAX_BYTES) {
    return { ok: false as const, error: "File must be under 20 MB" };
  }

  const contentType = file.type || mimeFromName(file.name) || "";
  const allowed = allowedTypes(bucket);
  if (!contentType || !allowed.includes(contentType)) {
    return {
      ok: false as const,
      error:
        bucket === "brand"
          ? "Only JPEG, PNG, WebP, GIF, or SVG images are allowed"
          : "Only JPEG, PNG, WebP, or GIF images are allowed",
    };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType,
    upsert: false,
  });

  if (error) return { ok: false as const, error: error.message };

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { ok: true as const, url: data.publicUrl };
}

export async function uploadAdminFile(file: File, bucket: StorageBucket) {
  const { supabase } = await requireAdmin();
  return uploadToBucket(supabase, file, bucket);
}

/** Upload a hero slide image — center-cropped to 16:9 so the carousel frame stays consistent. */
export async function uploadHeroImage(file: File) {
  const { supabase } = await requireAdmin();

  if (!file || file.size === 0) {
    return { ok: false as const, error: "No file selected" };
  }

  if (file.size > MAX_BYTES) {
    return { ok: false as const, error: "File must be under 20 MB" };
  }

  try {
    const { buffer, contentType, ext } = await processHeroUpload(file);
    const path = `hero/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const { error } = await supabase.storage.from("gallery").upload(path, buffer, {
      contentType,
      upsert: false,
    });

    if (error) return { ok: false as const, error: error.message };

    const { data } = supabase.storage.from("gallery").getPublicUrl(path);
    return { ok: true as const, url: data.publicUrl };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Hero image processing failed",
    };
  }
}
