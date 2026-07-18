"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ChevronDown, Search } from "lucide-react";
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

function matchesQuery(item: NavTourItem, locale: Locale, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [itemTitle(item, locale), item.title_en, item.summary_en ?? "", item.route_label ?? "", item.slug]
    .join(" ")
    .toLowerCase()
    .includes(q);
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
  const [query, setQuery] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredPackages = useMemo(
    () => packages.filter((item) => matchesQuery(item, locale, query)),
    [packages, locale, query],
  );
  const filteredUpcoming = useMemo(
    () => upcoming.filter((item) => matchesQuery(item, locale, query)),
    [upcoming, locale, query],
  );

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
          "flex items-center gap-1 text-sm transition hover:text-primary",
          open && "font-medium text-primary",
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
          className="absolute top-full z-50 mt-2 w-[min(95vw,380px)] rounded-2xl border border-border bg-background p-2 shadow-xl"
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <div className="mb-2 flex items-center gap-2 rounded-xl border border-border px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPackagesOpen(true);
                setUpcomingOpen(true);
              }}
              placeholder={t("search.filterPackages")}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              aria-label={t("search.filterPackages")}
            />
          </div>

          <div className="rounded-xl">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              onClick={() => setPackagesOpen((v) => !v)}
              aria-expanded={packagesOpen}
            >
              {t("nav.packages")}
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {filteredPackages.length}
                <ChevronDown className={cn("h-3.5 w-3.5 transition", packagesOpen && "rotate-180")} />
              </span>
            </button>
            {packagesOpen && (
              <div className="ms-2 mb-1 flex max-h-56 flex-col gap-0.5 overflow-y-auto border-s border-border ps-2">
                {filteredPackages.map((pkg) => (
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
                {filteredPackages.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">{t("search.noResults")}</p>
                )}
                <Link
                  href={query.trim() ? `/packages?q=${encodeURIComponent(query.trim())}` : "/packages"}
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
              <span className="flex items-center gap-2 text-xs text-muted-foreground">
                {filteredUpcoming.length}
                <ChevronDown className={cn("h-3.5 w-3.5 transition", upcomingOpen && "rotate-180")} />
              </span>
            </button>
            {upcomingOpen && (
              <div className="ms-2 mb-1 flex max-h-56 flex-col gap-0.5 overflow-y-auto border-s border-border ps-2">
                {filteredUpcoming.map((tour) => (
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
                {filteredUpcoming.length === 0 && (
                  <p className="px-3 py-2 text-sm text-muted-foreground">{t("search.noResults")}</p>
                )}
                <Link
                  href={query.trim() ? `/upcoming-tours?q=${encodeURIComponent(query.trim())}` : "/upcoming-tours"}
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
