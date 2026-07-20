"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";
import type { Locale } from "@/i18n/config";

export type NavTourItem = {
  slug: string;
  title_en: string;
  title_dari?: string | null;
  title_pashto?: string | null;
  summary_en?: string | null;
  route_label?: string | null;
};

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

export function PackageDropdown({
  packages,
  upcoming,
}: {
  packages: NavTourItem[];
  upcoming: NavTourItem[];
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const [packagesOpen, setPackagesOpen] = useState(true);
  const [upcomingOpen, setUpcomingOpen] = useState(true);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const openMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
    setPackagesOpen(true);
    setUpcomingOpen(true);
  }, []);

  const scheduleClose = useCallback(() => {
    closeTimer.current = setTimeout(() => setOpen(false), 250);
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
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

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative hidden lg:block" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
      <button
        type="button"
        onClick={() => {
          setOpen((v) => {
            const next = !v;
            if (next) {
              setPackagesOpen(true);
              setUpcomingOpen(true);
            }
            return next;
          });
        }}
        className={cn(
          "nav-trigger flex items-center gap-1 whitespace-nowrap text-[13px] font-semibold tracking-wide transition hover:text-primary",
          open ? "nav-trigger-active text-primary" : "",
        )}
        aria-expanded={open}
        aria-haspopup="true"
      >
        {t("nav.tours")}
        <ChevronDown className={cn("h-3.5 w-3.5 transition", open && "rotate-180")} />
      </button>

      {open && (
        <div
          role="menu"
          className="nav-panel absolute top-full z-50 mt-2 w-[min(95vw,360px)] rounded-2xl border border-border bg-background p-2 shadow-xl"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="rounded-xl">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              onClick={() => setPackagesOpen((v) => !v)}
              aria-expanded={packagesOpen}
            >
              {t("nav.packages")}
              <ChevronDown className={cn("h-3.5 w-3.5 transition", packagesOpen && "rotate-180")} />
            </button>
            {packagesOpen && (
              <div className="ms-2 mb-1 flex max-h-56 flex-col gap-0.5 overflow-y-auto border-s border-border ps-2">
                {packages.map((pkg) => (
                  <Link
                    key={pkg.slug}
                    href={`/packages/${pkg.slug}`}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-foreground/90 hover:bg-muted hover:text-primary"
                  >
                    {itemTitle(pkg, locale)}
                  </Link>
                ))}
                {packages.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">{t("nav.noPackages")}</p>
                )}
                <Link
                  href="/packages"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-muted"
                >
                  {t("nav.viewAllPackages")} →
                </Link>
              </div>
            )}
          </div>

          <div className="mt-1 rounded-xl">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              onClick={() => setUpcomingOpen((v) => !v)}
              aria-expanded={upcomingOpen}
            >
              {t("nav.upcomingTours")}
              <ChevronDown className={cn("h-3.5 w-3.5 transition", upcomingOpen && "rotate-180")} />
            </button>
            {upcomingOpen && (
              <div className="ms-2 mb-1 flex max-h-56 flex-col gap-0.5 overflow-y-auto border-s border-border ps-2">
                {upcoming.map((tour) => (
                  <Link
                    key={tour.slug}
                    href="/upcoming-tours"
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-foreground/90 hover:bg-muted hover:text-primary"
                  >
                    {itemTitle(tour, locale)}
                  </Link>
                ))}
                {upcoming.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">{t("nav.noUpcoming")}</p>
                )}
                <Link
                  href="/upcoming-tours"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-muted"
                >
                  {t("nav.upcomingTours")} →
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
