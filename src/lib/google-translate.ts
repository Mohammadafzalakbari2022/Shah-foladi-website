import type { Locale } from "@/i18n/config";

/** Maps next-intl locales to Google Translate page-language codes. */
export function localeToGooglePageLanguage(locale: Locale): string {
  switch (locale) {
    case "dari":
      return "fa";
    case "ps":
      return "ps";
    default:
      return "en";
  }
}

/** Detect the visitor's preferred language from browser / region settings. */
export function detectBrowserGoogleLanguage(): string {
  if (typeof navigator === "undefined") return "en";

  const raw = navigator.language || navigator.languages?.[0] || "en";
  const lower = raw.toLowerCase();

  if (lower.startsWith("zh")) {
    return lower.includes("tw") || lower.includes("hk") ? "zh-TW" : "zh-CN";
  }
  if (lower.startsWith("pt")) return "pt";
  if (lower.startsWith("fil") || lower.startsWith("tl")) return "tl";

  return lower.split("-")[0] || "en";
}

/** True when the native site locale already matches what the browser expects. */
export function browserMatchesSiteLocale(siteLocale: Locale, browserCode: string): boolean {
  const pageLang = localeToGooglePageLanguage(siteLocale);
  if (browserCode === pageLang) return true;

  if (siteLocale === "en" && browserCode.startsWith("en")) return true;
  if (siteLocale === "dari" && (browserCode === "fa" || browserCode === "prs")) return true;
  if (siteLocale === "ps" && browserCode === "ps") return true;

  return false;
}

export function readGoogleTranslateTarget(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/);
  if (!match?.[1] || match[1] === "/auto/auto") return null;
  const parts = decodeURIComponent(match[1]).split("/").filter(Boolean);
  return parts.length >= 2 ? parts[parts.length - 1] : null;
}

export function setGoogleTranslateTarget(pageLanguage: string, targetLanguage: string) {
  const value = `/${pageLanguage}/${targetLanguage}`;
  document.cookie = `googtrans=${value}; path=/`;

  const host = window.location.hostname;
  if (host.endsWith("shahfoladi.com")) {
    document.cookie = `googtrans=${value}; path=/; domain=.shahfoladi.com`;
  }
}

export const GOOGLE_TRANSLATE_MANUAL_KEY = "sf-gtranslate-manual";
export const GOOGLE_TRANSLATE_AUTO_KEY = "sf-gtranslate-auto";

/** Major languages shown first in custom UIs (widget itself offers all Google languages). */
export const GOOGLE_TRANSLATE_SUGGESTED = [
  "en",
  "de",
  "fr",
  "es",
  "it",
  "nl",
  "ru",
  "ar",
  "tr",
  "fa",
  "hi",
  "ur",
  "zh-CN",
  "ja",
  "ko",
  "pt",
  "pl",
  "sv",
  "ps",
] as const;
