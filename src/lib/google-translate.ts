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
