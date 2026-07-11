"use server";

import { requireAdmin } from "@/lib/admin/auth";

export type StorageBucket = "gallery" | "brand" | "journey";

export async function uploadAdminFile(file: File, bucket: StorageBucket) {
  if (!file || file.size === 0) {
    return { ok: false as const, error: "No file selected" };
  }

  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return { ok: false as const, error: "File must be under 5 MB" };
  }

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!allowed.includes(file.type)) {
    return { ok: false as const, error: "Only JPEG, PNG, WebP, or GIF images are allowed" };
  }

  const { supabase } = await requireAdmin();
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) return { ok: false as const, error: error.message };

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { ok: true as const, url: data.publicUrl };
}
