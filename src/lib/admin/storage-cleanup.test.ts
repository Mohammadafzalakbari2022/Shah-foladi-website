import { describe, expect, it } from "vitest";
import { parseSupabaseStoragePublicUrl } from "@/lib/admin/storage-cleanup";

describe("parseSupabaseStoragePublicUrl", () => {
  it("parses gallery and brand public URLs", () => {
    expect(
      parseSupabaseStoragePublicUrl(
        "https://abc.supabase.co/storage/v1/object/public/gallery/hero/123-abcd.jpg",
      ),
    ).toEqual({ bucket: "gallery", path: "hero/123-abcd.jpg" });

    expect(
      parseSupabaseStoragePublicUrl(
        "https://abc.supabase.co/storage/v1/object/public/brand/logo-1.png",
      ),
    ).toEqual({ bucket: "brand", path: "logo-1.png" });
  });

  it("rejects local, external, and empty URLs", () => {
    expect(parseSupabaseStoragePublicUrl("/media/x.jpg")).toBeNull();
    expect(parseSupabaseStoragePublicUrl("https://images.unsplash.com/photo.jpg")).toBeNull();
    expect(parseSupabaseStoragePublicUrl("")).toBeNull();
    expect(parseSupabaseStoragePublicUrl(null)).toBeNull();
  });

  it("rejects unknown buckets", () => {
    expect(
      parseSupabaseStoragePublicUrl(
        "https://abc.supabase.co/storage/v1/object/public/other/file.jpg",
      ),
    ).toBeNull();
  });
});
