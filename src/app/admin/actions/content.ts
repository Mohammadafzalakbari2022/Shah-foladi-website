"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { slugify } from "@/lib/admin/notify";

export type ContentTable = "packages" | "destinations" | "hotels" | "guides" | "itineraries" | "blog_posts";

export async function upsertContent(table: ContentTable, formData: FormData, id?: string) {
  const { supabase } = await requireAdmin();
  const title = String(formData.get("title_en") ?? formData.get("name_en") ?? "");
  const slug = String(formData.get("slug") ?? slugify(title));

  const base: Record<string, unknown> = {
    slug,
    title_en: formData.get("title_en") ? String(formData.get("title_en")) : undefined,
    name_en: formData.get("name_en") ? String(formData.get("name_en")) : undefined,
    title_dari: String(formData.get("title_dari") ?? "") || null,
    title_pashto: String(formData.get("title_pashto") ?? "") || null,
    name_dari: String(formData.get("name_dari") ?? "") || null,
    name_pashto: String(formData.get("name_pashto") ?? "") || null,
    summary_en: String(formData.get("summary_en") ?? "") || null,
    summary_dari: String(formData.get("summary_dari") ?? "") || null,
    summary_pashto: String(formData.get("summary_pashto") ?? "") || null,
    description_en: String(formData.get("description_en") ?? "") || null,
    description_dari: String(formData.get("description_dari") ?? "") || null,
    description_pashto: String(formData.get("description_pashto") ?? "") || null,
    bio_en: String(formData.get("bio_en") ?? "") || null,
    excerpt_en: String(formData.get("excerpt_en") ?? "") || null,
    content_en: String(formData.get("content_en") ?? "") || null,
    location_en: String(formData.get("location_en") ?? "") || null,
    languages: String(formData.get("languages") ?? "") || null,
    image_url: String(formData.get("image_url") ?? "") || null,
    price_from: formData.get("price_from") ? Number(formData.get("price_from")) : null,
    duration_days: formData.get("duration_days") ? Number(formData.get("duration_days")) : null,
    latitude: formData.get("latitude") ? Number(formData.get("latitude")) : null,
    longitude: formData.get("longitude") ? Number(formData.get("longitude")) : null,
    province_slug: String(formData.get("province_slug") ?? "") || null,
    is_published: formData.get("is_published") === "on",
    updated_at: new Date().toISOString(),
  };

  Object.keys(base).forEach((k) => base[k] === undefined && delete base[k]);

  if (table === "itineraries") {
    try {
      base.days = JSON.parse(String(formData.get("days_json") ?? "[]"));
    } catch {
      base.days = [];
    }
  }

  if (id) {
    await supabase.from(table).update(base).eq("id", id);
  } else {
    await supabase.from(table).insert(base);
  }

  revalidatePath(`/admin/${table.replace("_posts", "")}`);
  revalidatePath("/en");

  if (table === "packages") {
    const destJson = formData.get("package_destinations_json");
    if (destJson) {
      try {
        const entries = JSON.parse(String(destJson)) as Array<{
          destination_id: string;
          days: number | null;
          sort_order: number;
        }>;
        const packageId = id ?? ((await supabase.from("packages").select("id").eq("slug", slug).single()).data?.id);
        if (packageId) {
          const { setPackageDestinations } = await import("./package-destinations");
          await setPackageDestinations(packageId, entries);
        }
      } catch {
        // ignore parse errors
      }
    }
  }
}

export async function deleteContent(table: ContentTable, id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from(table).delete().eq("id", id);
  revalidatePath(`/admin/${table.replace("_posts", "")}`);
}

export async function upsertGalleryImage(formData: FormData, id?: string) {
  const { supabase } = await requireAdmin();

  let imageUrl = String(formData.get("image_url") ?? "");
  const file = formData.get("image_file");
  if (file instanceof File && file.size > 0) {
    const { uploadAdminFile } = await import("@/lib/admin/upload");
    const uploaded = await uploadAdminFile(file, "gallery");
    if (!uploaded.ok) return { ok: false as const, error: uploaded.error };
    imageUrl = uploaded.url;
  }

  if (!imageUrl) return { ok: false as const, error: "Image URL or file required" };

  const payload = {
    title_en: String(formData.get("title_en") ?? "") || null,
    image_url: imageUrl,
    sort_order: Number(formData.get("sort_order") ?? 0),
    is_published: formData.get("is_published") === "on",
  };
  if (id) await supabase.from("gallery_images").update(payload).eq("id", id);
  else await supabase.from("gallery_images").insert(payload);
  revalidatePath("/admin/gallery");
  return { ok: true as const };
}

export async function deleteGalleryImage(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("gallery_images").delete().eq("id", id);
  revalidatePath("/admin/gallery");
}

export async function saveJourneyRoute(formData: FormData) {
  const { supabase } = await requireAdmin();
  const routeId = String(formData.get("route_id") ?? "");
  const title = String(formData.get("title_en") ?? "Afghanistan Tour");
  const isActive = formData.get("is_active") === "on";
  const isPublished = formData.get("is_published") === "on";

  let id = routeId;
  if (id) {
    await supabase.from("journey_routes").update({ title_en: title, is_active: isActive, is_published: isPublished }).eq("id", id);
  } else {
    const { data } = await supabase.from("journey_routes").insert({ title_en: title, is_active: isActive, is_published: isPublished }).select("id").single();
    id = data?.id ?? "";
  }

  if (isActive && id) {
    await supabase.from("journey_routes").update({ is_active: false }).neq("id", id);
    await supabase.from("journey_routes").update({ is_active: true }).eq("id", id);
  }

  revalidatePath("/admin/journey");
  revalidatePath("/en");
  return id;
}

export async function saveJourneyStop(formData: FormData, id?: string) {
  const { supabase } = await requireAdmin();
  const payload = {
    route_id: String(formData.get("route_id")),
    sort_order: Number(formData.get("sort_order") ?? 0),
    province_name: String(formData.get("province_name")),
    title_en: String(formData.get("title_en")),
    title_dari: String(formData.get("title_dari") ?? "") || null,
    title_pashto: String(formData.get("title_pashto") ?? "") || null,
    description_en: String(formData.get("description_en") ?? "") || null,
    image_url: String(formData.get("image_url") ?? "") || null,
    map_x: Number(formData.get("map_x") ?? 50),
    map_y: Number(formData.get("map_y") ?? 50),
  };
  if (id) await supabase.from("journey_stops").update(payload).eq("id", id);
  else await supabase.from("journey_stops").insert(payload);
  revalidatePath("/admin/journey");
  revalidatePath("/en");
}

export async function deleteJourneyStop(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("journey_stops").delete().eq("id", id);
  revalidatePath("/admin/journey");
}
