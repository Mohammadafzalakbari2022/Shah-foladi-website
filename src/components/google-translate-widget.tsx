"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import {
  browserMatchesSiteLocale,
  clearGoogleTranslateTarget,
  detectBrowserGoogleLanguage,
  GOOGLE_TRANSLATE_AUTO_KEY,
  GOOGLE_TRANSLATE_LANGUAGES,
  GOOGLE_TRANSLATE_MANUAL_KEY,
  localeToGooglePageLanguage,
  readGoogleTranslateTarget,
  setGoogleTranslateTarget,
} from "@/lib/google-translate";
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
const ENGINE_ID = "sf_google_translate_engine";

function maybeAutoTranslate(pageLanguage: string, siteLocale: Locale): boolean {
  try {
    if (localStorage.getItem(GOOGLE_TRANSLATE_MANUAL_KEY) === "1") return false;
    if (readGoogleTranslateTarget()) return false;
    if (sessionStorage.getItem(GOOGLE_TRANSLATE_AUTO_KEY) === "1") return false;

    const browserLang = detectBrowserGoogleLanguage();
    if (browserMatchesSiteLocale(siteLocale, browserLang)) return false;
    if (browserLang === pageLanguage) return false;

    sessionStorage.setItem(GOOGLE_TRANSLATE_AUTO_KEY, "1");
    setGoogleTranslateTarget(pageLanguage, browserLang);
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

function loadTranslateEngine(pageLanguage: string) {
  window.googleTranslateElementInit = () => {
    const element = document.getElementById(ENGINE_ID);
    if (!element || !window.google?.translate?.TranslateElement) return;

    element.innerHTML = "";
    new window.google.translate.TranslateElement(
      {
        pageLanguage,
        autoDisplay: false,
        layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
      },
      ENGINE_ID,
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
}

export function GoogleTranslateWidget() {
  const locale = useLocale() as Locale;
  const t = useTranslations("common");
  const pageLanguage = localeToGooglePageLanguage(locale);
  const [activeTarget, setActiveTarget] = useState("");

  useEffect(() => {
    if (maybeAutoTranslate(pageLanguage, locale)) return;
    setActiveTarget(readGoogleTranslateTarget() ?? "");
    loadTranslateEngine(pageLanguage);
  }, [locale, pageLanguage]);

  function onSelectChange(next: string) {
    try {
      localStorage.setItem(GOOGLE_TRANSLATE_MANUAL_KEY, "1");
    } catch {
      // ignore storage failures
    }

    if (!next) {
      clearGoogleTranslateTarget();
    } else {
      setGoogleTranslateTarget(pageLanguage, next);
    }

    window.location.reload();
  }

  return (
    <>
      <div id={ENGINE_ID} className="sf-translate-engine notranslate" aria-hidden="true" />

      <label className="header-translate-select notranslate relative inline-flex shrink-0 items-center">
        <span className="sr-only">{t("translatePage")}</span>
        <select
          value={activeTarget}
          onChange={(e) => onSelectChange(e.target.value)}
          className="appearance-none rounded-full border border-border bg-background py-1 pe-6 ps-2 text-[11px] font-semibold text-foreground outline-none transition hover:border-primary focus:border-primary xl:py-1.5 xl:pe-7 xl:ps-3 xl:text-xs"
          aria-label={t("translatePage")}
          title={t("translateHint")}
        >
          <option value="">{t("translatePage")}</option>
          {GOOGLE_TRANSLATE_LANGUAGES.filter((lang) => lang.code !== pageLanguage).map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-1.5 h-3 w-3 text-muted-foreground xl:end-2 xl:h-3.5 xl:w-3.5" aria-hidden />
      </label>
    </>
  );
}
