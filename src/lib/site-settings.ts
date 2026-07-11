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
  primary_color: "#0f766e",
  secondary_color: "#134e4a",
  accent_color: "#2dd4bf",
  telegram_url: null,
  notification_email: null,
  social_tiktok: null,
  social_instagram: null,
  social_facebook: null,
  social_x: null,
  social_youtube: null,
  social_linkedin: null,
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
