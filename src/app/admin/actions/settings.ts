"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";

export async function updateSiteSettings(formData: FormData) {
  const { supabase } = await requireAdmin();

  let logoUrl = String(formData.get("logo_url") ?? "") || null;
  const logoFile = formData.get("logo_file");
  if (logoFile instanceof File && logoFile.size > 0) {
    const { uploadAdminFile } = await import("@/lib/admin/upload");
    const uploaded = await uploadAdminFile(logoFile, "brand");
    if (uploaded.ok) logoUrl = uploaded.url;
  }

  const payload = {
    whatsapp: String(formData.get("whatsapp") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    telegram_url: String(formData.get("telegram_url") ?? "") || null,
    notification_email: String(formData.get("notification_email") ?? "") || null,
    primary_color: String(formData.get("primary_color") ?? "#cb9274"),
    secondary_color: String(formData.get("secondary_color") ?? "#a8755a"),
    accent_color: String(formData.get("accent_color") ?? "#e0d7c9"),
    logo_url: logoUrl,
    social_tiktok: String(formData.get("social_tiktok") ?? "") || null,
    social_instagram: String(formData.get("social_instagram") ?? "") || null,
    social_facebook: String(formData.get("social_facebook") ?? "") || null,
    social_x: String(formData.get("social_x") ?? "") || null,
    social_youtube: String(formData.get("social_youtube") ?? "") || null,
    social_linkedin: String(formData.get("social_linkedin") ?? "") || null,
    tripadvisor_url: String(formData.get("tripadvisor_url") ?? "") || null,
    google_reviews_url: String(formData.get("google_reviews_url") ?? "") || null,
    about_teaser_en: String(formData.get("about_teaser_en") ?? "") || null,
    address_en: String(formData.get("address_en") ?? ""),
    updated_at: new Date().toISOString(),
  };

  await supabase.from("site_settings").update(payload).eq("id", 1);
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
}

export async function updateLegalDocument(docType: string, formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase
    .from("legal_documents")
    .update({
      title_en: String(formData.get("title_en")),
      title_dari: String(formData.get("title_dari") ?? "") || null,
      title_pashto: String(formData.get("title_pashto") ?? "") || null,
      content_en: String(formData.get("content_en")),
      content_dari: String(formData.get("content_dari") ?? "") || null,
      content_pashto: String(formData.get("content_pashto") ?? "") || null,
      updated_at: new Date().toISOString(),
    })
    .eq("doc_type", docType);
  revalidatePath("/admin/agreements");
  revalidatePath("/en/agreements");
}
