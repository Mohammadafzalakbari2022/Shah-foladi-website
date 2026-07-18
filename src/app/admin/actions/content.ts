"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { slugify } from "@/lib/admin/notify";

export type ContentTable =
  | "packages"
  | "destinations"
  | "hotels"
  | "guides"
  | "itineraries"
  | "blog_posts"
  | "services"
  | "team_members"
  | "faqs"
  | "tour_departures";

const adminPathFor: Record<ContentTable, string> = {
  packages: "/admin/packages",
  destinations: "/admin/destinations",
  hotels: "/admin/hotels",
  guides: "/admin/guides",
  itineraries: "/admin/itineraries",
  blog_posts: "/admin/blog",
  services: "/admin/services",
  team_members: "/admin/team",
  faqs: "/admin/faqs",
  tour_departures: "/admin/upcoming-tours",
};

function pick(obj: Record<string, unknown>, keys: string[]) {
  const out: Record<string, unknown> = {};
  for (const key of keys) {
    if (obj[key] !== undefined) out[key] = obj[key];
  }
  return out;
}

export async function upsertContent(table: ContentTable, formData: FormData, id?: string) {
  const { supabase } = await requireAdmin();
  const title = String(formData.get("title_en") ?? formData.get("name_en") ?? formData.get("question_en") ?? formData.get("name") ?? "");
  const slug = String(formData.get("slug") ?? slugify(title));

  const raw: Record<string, unknown> = {
    slug,
    title_en: formData.get("title_en") ? String(formData.get("title_en")) : undefined,
    name: formData.get("name") ? String(formData.get("name")) : undefined,
    name_en: formData.get("name_en") ? String(formData.get("name_en")) : undefined,
    title_dari: String(formData.get("title_dari") ?? "") || null,
    title_pashto: String(formData.get("title_pashto") ?? "") || null,
    summary_en: String(formData.get("summary_en") ?? "") || null,
    summary_dari: String(formData.get("summary_dari") ?? "") || null,
    summary_pashto: String(formData.get("summary_pashto") ?? "") || null,
    description_en: String(formData.get("description_en") ?? "") || null,
    description_dari: String(formData.get("description_dari") ?? "") || null,
    description_pashto: String(formData.get("description_pashto") ?? "") || null,
    bio_en: String(formData.get("bio_en") ?? "") || null,
    bio_dari: String(formData.get("bio_dari") ?? "") || null,
    bio_pashto: String(formData.get("bio_pashto") ?? "") || null,
    role_en: String(formData.get("role_en") ?? "") || null,
    role_dari: String(formData.get("role_dari") ?? "") || null,
    role_pashto: String(formData.get("role_pashto") ?? "") || null,
    excerpt_en: String(formData.get("excerpt_en") ?? "") || null,
    content_en: String(formData.get("content_en") ?? "") || null,
    location_en: String(formData.get("location_en") ?? "") || null,
    languages: String(formData.get("languages") ?? "") || null,
    image_url: String(formData.get("image_url") ?? "") || null,
    icon_key: String(formData.get("icon_key") ?? "") || null,
    category: String(formData.get("category") ?? "general"),
    question_en: String(formData.get("question_en") ?? "") || null,
    question_dari: String(formData.get("question_dari") ?? "") || null,
    question_pashto: String(formData.get("question_pashto") ?? "") || null,
    answer_en: String(formData.get("answer_en") ?? "") || null,
    answer_dari: String(formData.get("answer_dari") ?? "") || null,
    answer_pashto: String(formData.get("answer_pashto") ?? "") || null,
    badge: String(formData.get("badge") ?? "") || null,
    route_label: String(formData.get("route_label") ?? "") || null,
    audience_en: String(formData.get("audience_en") ?? "") || null,
    important_notes_en: String(formData.get("important_notes_en") ?? "") || null,
    price_from: formData.get("price_from") ? Number(formData.get("price_from")) : null,
    duration_days: formData.get("duration_days") ? Number(formData.get("duration_days")) : null,
    nights: formData.get("nights") ? Number(formData.get("nights")) : null,
    days: formData.get("days") ? Number(formData.get("days")) : null,
    sort_order: formData.get("sort_order") ? Number(formData.get("sort_order")) : 0,
    latitude: formData.get("latitude") ? Number(formData.get("latitude")) : null,
    longitude: formData.get("longitude") ? Number(formData.get("longitude")) : null,
    province_slug: String(formData.get("province_slug") ?? "") || null,
    start_date: String(formData.get("start_date") ?? "") || null,
    end_date: String(formData.get("end_date") ?? "") || null,
    is_published: formData.get("is_published") === "on",
    updated_at: new Date().toISOString(),
  };

  const includesRaw = String(formData.get("includes_text") ?? "");
  if (includesRaw) raw.includes = includesRaw.split("\n").map((s) => s.trim()).filter(Boolean);
  const excludesRaw = String(formData.get("excludes_text") ?? "");
  if (excludesRaw) raw.excludes = excludesRaw.split("\n").map((s) => s.trim()).filter(Boolean);

  if (table === "itineraries") {
    try {
      raw.days = JSON.parse(String(formData.get("days_json") ?? "[]"));
    } catch {
      raw.days = [];
    }
  }

  const fieldMap: Record<ContentTable, string[]> = {
    packages: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "description_en", "description_dari", "description_pashto", "image_url", "price_from", "duration_days",
      "province_slug", "route_label", "audience_en", "important_notes_en", "includes", "excludes",
      "is_published", "updated_at",
    ],
    destinations: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "description_en", "description_dari", "description_pashto", "image_url", "latitude", "longitude",
      "is_published", "updated_at",
    ],
    hotels: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "description_en", "description_dari", "description_pashto", "image_url", "location_en", "latitude",
      "longitude", "is_published", "updated_at",
    ],
    guides: [
      "slug", "name_en", "name_dari", "name_pashto", "bio_en", "languages", "image_url", "is_published", "updated_at",
    ],
    itineraries: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "days", "is_published", "updated_at",
    ],
    blog_posts: [
      "slug", "title_en", "title_dari", "title_pashto", "excerpt_en", "content_en", "image_url",
      "is_published", "updated_at",
    ],
    services: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "description_en", "description_dari", "description_pashto", "icon_key", "image_url", "sort_order",
      "is_published", "updated_at",
    ],
    team_members: [
      "name", "role_en", "role_dari", "role_pashto", "bio_en", "bio_dari", "bio_pashto", "image_url",
      "sort_order", "is_published", "updated_at",
    ],
    faqs: [
      "category", "question_en", "question_dari", "question_pashto", "answer_en", "answer_dari",
      "answer_pashto", "sort_order", "is_published",
    ],
    tour_departures: [
      "slug", "title_en", "title_dari", "title_pashto", "summary_en", "summary_dari", "summary_pashto",
      "start_date", "end_date", "nights", "days", "badge", "image_url", "sort_order", "is_published", "updated_at",
    ],
  };

  const base = pick(raw, fieldMap[table]);

  if (id) {
    await supabase.from(table).update(base).eq("id", id);
  } else {
    await supabase.from(table).insert(base);
  }

  revalidatePath(adminPathFor[table]);
  revalidatePath("/en");
  revalidatePath("/");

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
  revalidatePath(adminPathFor[table]);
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
    location_tag: String(formData.get("location_tag") ?? "") || null,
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
