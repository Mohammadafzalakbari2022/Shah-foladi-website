import { createClient } from "@/lib/supabase/server";

export type SiteSettings = {
  id: number;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  address_en: string | null;
  address_dari: string | null;
  address_pashto: string | null;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  accent_color: string | null;
  telegram_url: string | null;
  notification_email: string | null;
  social_tiktok: string | null;
  social_instagram: string | null;
  social_facebook: string | null;
  social_x: string | null;
  social_youtube: string | null;
  social_linkedin: string | null;
  tripadvisor_url: string | null;
  google_reviews_url: string | null;
  about_teaser_en: string | null;
  about_teaser_dari: string | null;
  about_teaser_pashto: string | null;
  why_us: Array<{ title: string; body: string }> | null;
  testimonials: Array<{ quote: string; name: string; country?: string; avatar_url?: string }> | null;
};

const defaults: SiteSettings = {
  id: 1,
  whatsapp: "+93700000000",
  phone: "+93700000000",
  email: "hello@shahfoladi.com",
  address_en: "Kabul, Afghanistan",
  address_dari: "کابل، افغانستان",
  address_pashto: "کابل، افغانستان",
  logo_url: null,
  primary_color: "#cb9274",
  secondary_color: "#a8755a",
  accent_color: "#e0d7c9",
  telegram_url: null,
  notification_email: null,
  social_tiktok: null,
  social_instagram: null,
  social_facebook: null,
  social_x: null,
  social_youtube: null,
  social_linkedin: null,
  tripadvisor_url: null,
  google_reviews_url: null,
  about_teaser_en: null,
  about_teaser_dari: null,
  about_teaser_pashto: null,
  why_us: null,
  testimonials: null,
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    return data ? { ...defaults, ...data } : defaults;
  } catch {
    return defaults;
  }
}

export function siteSettingsCssVars(settings: SiteSettings) {
  return {
    "--primary-custom": settings.primary_color ?? defaults.primary_color,
    "--secondary-custom": settings.secondary_color ?? defaults.secondary_color,
    "--accent-custom": settings.accent_color ?? defaults.accent_color,
  } as Record<string, string>;
}
