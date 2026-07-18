"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { SocialLinks } from "./social-links";
import { PackageDropdown, type NavTourItem } from "./package-dropdown";
import { SiteSearch } from "./site-search";
import type { SiteSettings } from "@/lib/site-settings";
import type { CatalogItem } from "@/lib/catalog-search";

const DEFAULT_LOGO = "/brand/logo-source.png";

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

export function SiteHeader({
  logoUrl,
  settings,
  packages = [],
  upcoming = [],
  catalog = [],
}: {
  logoUrl?: string | null;
  settings?: SiteSettings;
  packages?: NavTourItem[];
  upcoming?: NavTourItem[];
  catalog?: CatalogItem[];
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toursOpen, setToursOpen] = useState(true);
  const [packagesOpen, setPackagesOpen] = useState(true);
  const [upcomingOpen, setUpcomingOpen] = useState(true);
  const [toursQuery, setToursQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logo = logoUrl || DEFAULT_LOGO;

  const filteredPackages = packages.filter((pkg) => {
    const q = toursQuery.trim().toLowerCase();
    if (!q) return true;
    return [itemTitle(pkg, locale), pkg.title_en, pkg.slug].join(" ").toLowerCase().includes(q);
  });
  const filteredUpcoming = upcoming.filter((tour) => {
    const q = toursQuery.trim().toLowerCase();
    if (!q) return true;
    return [itemTitle(tour, locale), tour.title_en, tour.slug].join(" ").toLowerCase().includes(q);
  });

  const closeMenu = () => {
    setOpen(false);
    setAboutOpen(false);
    setToursOpen(true);
    setPackagesOpen(true);
    setUpcomingOpen(true);
    setToursQuery("");
  };

  const openMobileMenu = () => {
    setOpen(true);
    setToursOpen(true);
    setPackagesOpen(true);
    setUpcomingOpen(true);
  };

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    closeMenu();
  }, [pathname]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || toggleRef.current?.contains(target)) return;
      closeMenu();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const linkClass = (path: string) =>
    cn("text-sm transition hover:text-primary", pathname.startsWith(path) && "font-medium text-primary");

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-[rgba(224,215,201,0.96)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="flex items-center gap-3" onClick={closeMenu}>
          <Image
            src={logo}
            alt="Shah Foladi Travel"
            width={48}
            height={48}
            className="h-12 w-12 rounded-md object-contain"
            priority
          />
          <div className="space-y-0.5">
            <p className="text-lg font-semibold tracking-tight">{t("brand")}</p>
            <p className="text-xs text-muted-foreground">{t("tagline")}</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          <PackageDropdown packages={packages} upcoming={upcoming} />
          <Link href="/destinations" className={linkClass("/destinations")}>
            {t("nav.destinations")}
          </Link>
          <Link href="/services" className={linkClass("/services")}>
            {t("nav.services")}
          </Link>
          <div className="relative">
            <button
              type="button"
              className={cn(linkClass("/about"), "inline-flex items-center gap-1")}
              onMouseEnter={() => setAboutOpen(true)}
              onMouseLeave={() => setAboutOpen(false)}
              onClick={() => setAboutOpen((v) => !v)}
            >
              {t("nav.about")}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {aboutOpen && (
              <div
                className="absolute left-0 top-full z-50 min-w-[180px] rounded-xl border border-border bg-background p-2 shadow-lg"
                onMouseEnter={() => setAboutOpen(true)}
                onMouseLeave={() => setAboutOpen(false)}
              >
                <Link href="/about" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                  {t("nav.aboutUs")}
                </Link>
                <Link href="/team" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                  {t("nav.team")}
                </Link>
                <Link href="/gallery" className="block rounded-lg px-3 py-2 text-sm hover:bg-muted">
                  {t("nav.gallery")}
                </Link>
              </div>
            )}
          </div>
          <Link href="/blog" className={linkClass("/blog")}>
            {t("nav.articles")}
          </Link>
          <Link href="/faq" className={linkClass("/faq")}>
            {t("nav.faq")}
          </Link>
          <Link href="/contact" className={linkClass("/contact")}>
            {t("nav.contact")}
          </Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <SiteSearch catalog={catalog} />
          <LocaleSwitcher current={locale} />
          <Link href="/book" className="btn-primary rounded-full px-4 py-2 text-sm font-medium">
            {t("nav.book")}
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="rounded-lg p-2 transition hover:bg-muted lg:hidden"
          aria-label={t("nav.menu")}
          aria-expanded={open}
          onClick={() => (open ? closeMenu() : openMobileMenu())}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <>
          <div className="fixed inset-0 top-[73px] z-40 bg-black/40 lg:hidden" aria-hidden onClick={closeMenu} />
          <div
            ref={menuRef}
            className="fixed inset-x-0 top-[73px] z-50 max-h-[calc(100dvh-73px)] overflow-y-auto border-t border-border bg-background px-4 py-4 shadow-lg lg:hidden"
          >
            <nav className="flex flex-col gap-1">
              <div className="mb-3">
                <SiteSearch catalog={catalog} />
              </div>

              <button
                type="button"
                className="flex items-center justify-between py-2.5 text-left text-base font-medium"
                onClick={() => setToursOpen((v) => !v)}
                aria-expanded={toursOpen}
              >
                {t("nav.tours")}
                <ChevronDown className={cn("h-4 w-4 transition", toursOpen && "rotate-180")} />
              </button>
              {toursOpen && (
                <div className="mb-2 ms-2 flex flex-col gap-1 border-s border-border ps-3">
                  <div className="mb-1 flex items-center gap-2 rounded-lg border border-border px-2 py-1.5">
                    <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <input
                      value={toursQuery}
                      onChange={(e) => {
                        setToursQuery(e.target.value);
                        setPackagesOpen(true);
                        setUpcomingOpen(true);
                      }}
                      placeholder={t("search.filterPackages")}
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    className="flex items-center justify-between py-2 text-left text-sm font-medium"
                    onClick={() => setPackagesOpen((v) => !v)}
                    aria-expanded={packagesOpen}
                  >
                    {t("nav.packages")}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition", packagesOpen && "rotate-180")} />
                  </button>
                  {packagesOpen && (
                    <div className="mb-1 ms-2 flex flex-col gap-0.5 border-s border-border ps-3">
                      {filteredPackages.map((pkg) => (
                        <Link
                          key={pkg.slug}
                          href={`/packages/${pkg.slug}`}
                          onClick={closeMenu}
                          className="py-2 text-sm hover:text-primary"
                        >
                          {itemTitle(pkg, locale)}
                        </Link>
                      ))}
                      {filteredPackages.length === 0 && (
                        <p className="py-2 text-sm text-muted-foreground">{t("search.noResults")}</p>
                      )}
                      <Link
                        href={toursQuery.trim() ? `/packages?q=${encodeURIComponent(toursQuery.trim())}` : "/packages"}
                        onClick={closeMenu}
                        className="py-2 text-sm font-medium text-primary"
                      >
                        {t("nav.viewAllPackages")} →
                      </Link>
                    </div>
                  )}

                  <button
                    type="button"
                    className="flex items-center justify-between py-2 text-left text-sm font-medium"
                    onClick={() => setUpcomingOpen((v) => !v)}
                    aria-expanded={upcomingOpen}
                  >
                    {t("nav.upcomingTours")}
                    <ChevronDown className={cn("h-3.5 w-3.5 transition", upcomingOpen && "rotate-180")} />
                  </button>
                  {upcomingOpen && (
                    <div className="mb-1 ms-2 flex flex-col gap-0.5 border-s border-border ps-3">
                      {filteredUpcoming.map((tour) => (
                        <Link
                          key={tour.slug}
                          href="/upcoming-tours"
                          onClick={closeMenu}
                          className="py-2 text-sm hover:text-primary"
                        >
                          {itemTitle(tour, locale)}
                        </Link>
                      ))}
                      {filteredUpcoming.length === 0 && (
                        <p className="py-2 text-sm text-muted-foreground">{t("search.noResults")}</p>
                      )}
                      <Link
                        href={
                          toursQuery.trim()
                            ? `/upcoming-tours?q=${encodeURIComponent(toursQuery.trim())}`
                            : "/upcoming-tours"
                        }
                        onClick={closeMenu}
                        className="py-2 text-sm font-medium text-primary"
                      >
                        {t("nav.upcomingTours")} →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <Link href="/destinations" onClick={closeMenu} className="py-2.5 text-base">
                {t("nav.destinations")}
              </Link>
              <Link href="/services" onClick={closeMenu} className="py-2.5 text-base">
                {t("nav.services")}
              </Link>

              <button
                type="button"
                className="flex items-center justify-between py-2.5 text-left text-base"
                onClick={() => setAboutOpen((v) => !v)}
              >
                {t("nav.about")}
                <ChevronDown className={cn("h-4 w-4 transition", aboutOpen && "rotate-180")} />
              </button>
              {aboutOpen && (
                <div className="mb-2 ms-2 flex flex-col gap-1 border-s border-border ps-3">
                  <Link href="/about" onClick={closeMenu} className="py-2 text-sm">
                    {t("nav.aboutUs")}
                  </Link>
                  <Link href="/team" onClick={closeMenu} className="py-2 text-sm">
                    {t("nav.team")}
                  </Link>
                  <Link href="/gallery" onClick={closeMenu} className="py-2 text-sm">
                    {t("nav.gallery")}
                  </Link>
                </div>
              )}

              <Link href="/blog" onClick={closeMenu} className="py-2.5 text-base">
                {t("nav.articles")}
              </Link>
              <Link href="/faq" onClick={closeMenu} className="py-2.5 text-base">
                {t("nav.faq")}
              </Link>
              <Link href="/contact" onClick={closeMenu} className="py-2.5 text-base">
                {t("nav.contact")}
              </Link>
              <Link href="/book" onClick={closeMenu} className="py-2.5 font-medium text-primary">
                {t("nav.book")}
              </Link>

              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <LocaleSwitcher current={locale} />
              </div>
              {settings && <SocialLinks settings={settings} variant="compact" className="pt-2" />}
            </nav>
          </div>
        </>
      )}
    </header>
  );
}

function LocaleSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();
  return (
    <div className="flex gap-1 rounded-full border border-border p-1 text-xs">
      {(Object.keys(localeLabels) as Locale[]).map((locale) => (
        <Link
          key={locale}
          href={pathname}
          locale={locale}
          className={cn("rounded-full px-2 py-1", current === locale && "bg-primary text-primary-foreground")}
        >
          {localeLabels[locale]}
        </Link>
      ))}
    </div>
  );
}
