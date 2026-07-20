import type { SupabaseClient } from "@supabase/supabase-js";

export type StorageBucketName = "gallery" | "brand" | "journey";

export type StoredObjectRef = {
  bucket: StorageBucketName;
  path: string;
};

const ALLOWED_BUCKETS = new Set<string>(["gallery", "brand", "journey"]);
const PUBLIC_MARKER = "/storage/v1/object/public/";

/** Tables that store CMS image URLs in an `image_url` column. */
export const CMS_IMAGE_URL_TABLES = [
  "packages",
  "destinations",
  "blog_posts",
  "services",
  "team_members",
  "tour_departures",
  "gallery_images",
  "hero_slides",
  "destination_attractions",
] as const;

/**
 * Parse a Supabase public storage URL into bucket + object path.
 * Returns null for non-storage / external / local paths.
 */
export function parseSupabaseStoragePublicUrl(url: string | null | undefined): StoredObjectRef | null {
  const value = String(url ?? "").trim();
  if (!value || value.startsWith("/") || value.startsWith("blob:") || value.startsWith("data:")) {
    return null;
  }

  try {
    const parsed = new URL(value);
    const idx = parsed.pathname.indexOf(PUBLIC_MARKER);
    if (idx === -1) return null;

    const rest = decodeURIComponent(parsed.pathname.slice(idx + PUBLIC_MARKER.length));
    const slash = rest.indexOf("/");
    if (slash <= 0) return null;

    const bucket = rest.slice(0, slash);
    const path = rest.slice(slash + 1).replace(/^\/+/, "");
    if (!ALLOWED_BUCKETS.has(bucket) || !path) return null;

    return { bucket: bucket as StorageBucketName, path };
  } catch {
    return null;
  }
}

/** True when any CMS row (or site logo) still points at this exact URL. */
export async function isCmsImageUrlStillReferenced(
  supabase: SupabaseClient,
  url: string,
): Promise<boolean> {
  const target = url.trim();
  if (!target) return false;

  const checks = await Promise.all([
    ...CMS_IMAGE_URL_TABLES.map((table) =>
      supabase.from(table).select("id").eq("image_url", target).limit(1),
    ),
    supabase.from("site_settings").select("id").eq("logo_url", target).limit(1),
  ]);

  return checks.some((result) => (result.data?.length ?? 0) > 0);
}

/**
 * Best-effort delete of a storage object **only if** no CMS row still references the URL.
 * Safe for multi-image pages (gallery, hero slides, highlights): siblings keep their files.
 */
export async function removeStoredCmsImageIfOrphaned(
  supabase: SupabaseClient,
  url: string | null | undefined,
): Promise<{ removed: boolean; reason?: string }> {
  const target = String(url ?? "").trim();
  if (!target) return { removed: false, reason: "empty" };

  const ref = parseSupabaseStoragePublicUrl(target);
  if (!ref) return { removed: false, reason: "not-supabase-storage" };

  try {
    if (await isCmsImageUrlStillReferenced(supabase, target)) {
      return { removed: false, reason: "still-referenced" };
    }

    const { error } = await supabase.storage.from(ref.bucket).remove([ref.path]);
    if (error) return { removed: false, reason: error.message };
    return { removed: true };
  } catch (err) {
    return {
      removed: false,
      reason: err instanceof Error ? err.message : "cleanup-failed",
    };
  }
}

/**
 * After a successful DB replace/clear: delete the previous storage file when it differs
 * from the new URL and is no longer referenced anywhere.
 */
export async function cleanupReplacedCmsImage(
  supabase: SupabaseClient,
  previousUrl: string | null | undefined,
  nextUrl: string | null | undefined,
): Promise<void> {
  const prev = String(previousUrl ?? "").trim();
  const next = String(nextUrl ?? "").trim();
  if (!prev || prev === next) return;
  await removeStoredCmsImageIfOrphaned(supabase, prev);
}

/** Cleanup many URLs (e.g. deleted destination highlights). Dedupes first. */
export async function cleanupOrphanedCmsImages(
  supabase: SupabaseClient,
  urls: Array<string | null | undefined>,
): Promise<void> {
  const unique = [...new Set(urls.map((u) => String(u ?? "").trim()).filter(Boolean))];
  for (const url of unique) {
    await removeStoredCmsImageIfOrphaned(supabase, url);
  }
}
