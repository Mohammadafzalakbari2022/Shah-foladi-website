"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { localeLabels, locales, type Locale } from "@/i18n/config";

export function HeaderLanguageMenu({ compact = false }: { compact?: boolean }) {
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function chooseSiteLanguage(next: Locale) {
    setOpen(false);
    startTransition(() => {
      router.replace(pathname, { locale: next });
    });
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        className={cn(
          "inline-flex items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-primary",
          compact ? "h-7 w-7" : "h-8 w-8",
          open && "bg-muted text-primary",
        )}
        aria-label={t("language")}
        aria-expanded={open}
        aria-haspopup="menu"
        title={t("languageHint")}
        onClick={() => setOpen((v) => !v)}
      >
        <Globe className={compact ? "h-4 w-4" : "h-[1.125rem] w-[1.125rem]"} aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="nav-panel absolute end-0 top-[calc(100%+0.35rem)] z-[70] w-[min(92vw,15rem)] rounded-2xl border border-border bg-background p-1.5 shadow-xl"
        >
          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {t("siteLanguage")}
          </p>
          {locales.map((code) => (
            <button
              key={code}
              type="button"
              role="menuitem"
              disabled={pending}
              onClick={() => chooseSiteLanguage(code)}
              className={cn(
                "flex w-full rounded-lg px-2.5 py-2 text-start text-sm transition hover:bg-muted hover:text-primary",
                locale === code && "bg-muted font-semibold text-primary",
              )}
            >
              {localeLabels[code]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
