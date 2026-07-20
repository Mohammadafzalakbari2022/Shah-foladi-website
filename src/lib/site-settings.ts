import { unstable_cache } from "next/cache";
import { CMS_CACHE_SECONDS } from "@/lib/cache-config";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { BRAND_COLORS } from "@/lib/brand";
import { brandAccent, brandPrimary, brandSecondary } from "@/lib/colors";

export type PaymentSettings = {
  payment_bank_name: string | null;
  payment_account_name: string | null;
  payment_account_number: string | null;
  payment_iban: string | null;
  payment_swift: string | null;
  payment_currency: string | null;
  payment_instructions_en: string | null;
  payment_instructions_dari: string | null;
  payment_instructions_pashto: string | null;
  payment_whatsapp_note_en: string | null;
  hesabpay_enabled: boolean;
};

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
  glass_look_enabled: boolean;
} & PaymentSettings;

const defaults: SiteSettings = {
  id: 1,
  whatsapp: "+93700000000",
  phone: "+93700000000",
  email: "hello@shahfoladi.com",
  address_en: "Kabul, Afghanistan",
  address_dari: "کابل، افغانستان",
  address_pashto: "کابل، افغانستان",
  logo_url: null,
  primary_color: BRAND_COLORS.primary,
  secondary_color: BRAND_COLORS.secondary,
  accent_color: BRAND_COLORS.accent,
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
  glass_look_enabled: false,
  payment_bank_name: null,
  payment_account_name: null,
  payment_account_number: null,
  payment_iban: null,
  payment_swift: null,
  payment_currency: "USD",
  payment_instructions_en:
    "Do not pay online on this website. After you submit a booking, confirm details with us on WhatsApp. We will verify your request, then share or confirm the bank transfer steps.",
  payment_instructions_dari: null,
  payment_instructions_pashto: null,
  payment_whatsapp_note_en: "Please confirm my booking and payment details before I transfer money.",
  hesabpay_enabled: false,
};

async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const supabase = createPublicClient();
    const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return defaults;

    return {
      ...defaults,
      ...data,
      primary_color: brandPrimary(data.primary_color),
      secondary_color: brandSecondary(data.secondary_color),
      accent_color: brandAccent(data.accent_color),
      glass_look_enabled: Boolean(data.glass_look_enabled),
      payment_currency: data.payment_currency || defaults.payment_currency,
      hesabpay_enabled: Boolean(data.hesabpay_enabled),
    };
  } catch {
    return defaults;
  }
}

const getCachedSiteSettings = unstable_cache(fetchSiteSettings, ["cms-site-settings"], {
  revalidate: CMS_CACHE_SECONDS,
  tags: [CACHE_TAGS.siteSettings, CACHE_TAGS.all],
});

/** Cross-request Data Cache + per-request React.cache dedupe. Cookie-free. */
export const getSiteSettings = cache(() => getCachedSiteSettings());

/**
 * CSS variables applied site-wide. Defaults = current Peace Hope brand palette.
 */
export function siteSettingsCssVars(settings: SiteSettings) {
  const primary = brandPrimary(settings.primary_color);
  const secondary = brandSecondary(settings.secondary_color);
  const accent = brandAccent(settings.accent_color);

  return {
    "--primary": primary,
    "--primary-custom": primary,
    "--secondary": secondary,
    "--secondary-custom": secondary,
    "--accent": accent,
    "--accent-custom": accent,
    "--muted": accent,
  } as Record<string, string>;
}

export function paymentInstructionsForLocale(settings: SiteSettings, locale: string) {
  if (locale === "dari" && settings.payment_instructions_dari) return settings.payment_instructions_dari;
  if (locale === "ps" && settings.payment_instructions_pashto) return settings.payment_instructions_pashto;
  return settings.payment_instructions_en ?? defaults.payment_instructions_en ?? "";
}
