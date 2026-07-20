"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localeToGooglePageLanguage } from "@/lib/google-translate";
import type { Locale } from "@/i18n/config";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate: {
        TranslateElement: {
          new (
            options: {
              pageLanguage: string;
              includedLanguages?: string;
              autoDisplay?: boolean;
              layout?: number;
            },
            elementId: string,
          ): void;
          InlineLayout: {
            SIMPLE: number;
          };
        };
      };
    };
  }
}

const SCRIPT_ID = "google-translate-script";
const ELEMENT_ID = "google_translate_element";

export function GoogleTranslateWidget() {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");

  useEffect(() => {
    const pageLanguage = localeToGooglePageLanguage(locale);

    window.googleTranslateElementInit = () => {
      const element = document.getElementById(ELEMENT_ID);
      if (!element || !window.google?.translate?.TranslateElement) return;

      element.innerHTML = "";
      new window.google.translate.TranslateElement(
        {
          pageLanguage,
          autoDisplay: false,
          layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
        },
        ELEMENT_ID,
      );
    };

    if (window.google?.translate?.TranslateElement) {
      window.googleTranslateElementInit();
      return;
    }

    if (document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;
    document.body.appendChild(script);
  }, [locale]);

  return (
    <div className="google-translate-widget notranslate" title={t("translateHint")}>
      <span className="sr-only">{t("translatePage")}</span>
      <div id={ELEMENT_ID} />
    </div>
  );
}
