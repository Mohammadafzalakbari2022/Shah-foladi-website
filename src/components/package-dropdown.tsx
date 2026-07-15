"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { localizedField } from "@/lib/content";
import type { Locale } from "@/i18n/config";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type PackagePreview = {
  slug: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  summary_en?: string | null;
  summary_dari?: string | null;
  summary_pashto?: string | null;
  price_from?: number | null;
  duration_days?: number | null;
  image_url?: string | null;
};

export function PackageDropdown({ packages }: { packages: PackagePreview[] }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const openMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpen(false), 250);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const toggleMenu = useCallback(() => {
    setOpen((v) => !v);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScroll = () => setOpen(false);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        className={cn(
          "text-sm transition hover:text-primary",
          open && "font-medium text-primary",
        )}
        aria-expanded={open}
        aria-haspopup="true"
      >
        {t("nav.packages")}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute top-full left-1/2 z-50 mt-2 w-[min(95vw,680px)] -translate-x-1/2 rounded-2xl border border-border bg-background p-4 shadow-xl"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Link
                key={pkg.slug}
                href={`/packages/${pkg.slug}`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {pkg.image_url && (
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={pkg.image_url}
                      alt={localizedField(pkg, locale, "title")}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 95vw, (max-width: 1024px) 50vw, 230px"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <h3 className="text-sm font-semibold leading-snug tracking-tight">
                    {localizedField(pkg, locale, "title")}
                  </h3>
                  {localizedField(pkg, locale, "summary") && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {localizedField(pkg, locale, "summary")}
                    </p>
                  )}
                  <div className="mt-auto flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                    {pkg.price_from != null && (
                      <span className="font-medium text-primary">
                        {t("common.from")} ${pkg.price_from}
                      </span>
                    )}
                    {pkg.duration_days != null && (
                      <span>
                        · {pkg.duration_days} {t("common.days")}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <Link
            href="/packages"
            onClick={() => setOpen(false)}
            className="mt-3 block text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t("pages.packages")} →
          </Link>
        </div>
      )}
    </div>
  );
}
