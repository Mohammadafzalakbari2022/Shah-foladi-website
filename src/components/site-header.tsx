"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { localeShortLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { ChevronDown, Menu, X } from "lucide-react";
import type { ReactNode } from "react";
import { PackageDropdown, type NavTourItem } from "./package-dropdown";
import { DestinationsDropdown } from "./destinations-dropdown";
import { HeaderSearch } from "./header-search";
import type { CatalogItem } from "@/lib/catalog-search";
import { GoogleTranslateWidget } from "@/components/google-translate-widget";

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

/** Minimal air around the logo so it never touches edges or the search row. */
const HEADER_GAP = "gap-0.5"; // 2px below logo, above search

function navLinkClass(active: boolean) {
  return cn("nav-trigger whitespace-nowrap transition hover:text-primary", active && "nav-trigger-active text-primary");
}

export function SiteHeader({
  brandMark,
  packages = [],
  upcoming = [],
  destinations = [],
  catalog = [],
}: {
  brandMark: ReactNode;
  packages?: NavTourItem[];
  upcoming?: NavTourItem[];
  destinations?: NavTourItem[];
  catalog?: CatalogItem[];
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  // Mobile accordions open by default for easier browsing
  const [toursOpen, setToursOpen] = useState(true);
  const [destinationsOpen, setDestinationsOpen] = useState(true);
  const [aboutMobileOpen, setAboutMobileOpen] = useState(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const lastScrollY = useRef(0);
  const [headerHidden, setHeaderHidden] = useState(false);

  const closeMenu = () => {
    setOpen(false);
    setAboutOpen(false);
    // Keep nested sections open for next visit
    setToursOpen(true);
    setDestinationsOpen(true);
    setAboutMobileOpen(true);
  };

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    closeMenu();
    setHeaderHidden(false);
  }, [pathname]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!open) return;

    // Do not lock body scroll — Android needs the drawer itself to scroll freely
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
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Hide header while scrolling down, reveal again when scrolling up (all screen sizes)
  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      if (open) {
        setHeaderHidden(false);
        lastScrollY.current = window.scrollY;
        return;
      }

      const y = window.scrollY;
      const delta = y - lastScrollY.current;

      if (y < 48) {
        setHeaderHidden(false);
      } else if (delta > 6) {
        setHeaderHidden(true);
      } else if (delta < -6) {
        setHeaderHidden(false);
      }

      lastScrollY.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-border/70 bg-[color-mix(in_srgb,var(--accent)_96%,transparent)] backdrop-blur transition-transform duration-300 ease-out",
        headerHidden && !open ? "-translate-y-full" : "translate-y-0",
      )}
    >
      {/* Desktop — centered logo + search (Book inside search pill) */}
      <div className="mx-auto hidden max-w-7xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-1 px-3 lg:grid lg:px-4 xl:gap-2 2xl:gap-3 2xl:px-6">
        <nav className="flex min-w-0 flex-nowrap items-center justify-end gap-1 pb-1 xl:gap-1.5">
          <Link href="/" className={navLinkClass(pathname === "/" || pathname === "")}>
            {t("nav.home")}
          </Link>
          <PackageDropdown packages={packages} upcoming={upcoming} />
          <DestinationsDropdown destinations={destinations} />
          <Link href="/services" className={navLinkClass(isActive("/services"))}>
            {t("nav.services")}
          </Link>
        </nav>

        <div
          className={cn(
            "mx-0.5 flex w-[min(100%,250px)] shrink-0 flex-col items-center xl:mx-1 xl:w-[300px] 2xl:w-[340px]",
            HEADER_GAP,
            "pb-1",
          )}
        >
          {brandMark}
          <HeaderSearch
            catalog={catalog}
            className="w-full"
            compact
            trailing={
              <Link
                href="/book"
                className="btn-primary rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap"
              >
                {t("nav.book")}
              </Link>
            }
          />
        </div>

        <div className="flex min-w-0 flex-nowrap items-center justify-start gap-1 pb-1 xl:gap-1.5">
          <div className="relative">
            <button
              type="button"
              className={cn(
                navLinkClass(isActive("/about") || isActive("/team") || isActive("/gallery")),
                "inline-flex items-center gap-1",
              )}
              onMouseEnter={() => setAboutOpen(true)}
              onMouseLeave={() => setAboutOpen(false)}
              onClick={() => setAboutOpen((v) => !v)}
            >
              {t("nav.about")}
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {aboutOpen && (
              <div
                className="nav-panel absolute left-0 top-full z-50 min-w-[180px] rounded-xl border border-border bg-background p-2 shadow-lg"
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
          <Link href="/blog" className={navLinkClass(isActive("/blog"))}>
            {t("nav.articles")}
          </Link>
          <Link href="/faq" className={navLinkClass(isActive("/faq"))}>
            {t("nav.faq")}
          </Link>
          <Link href="/contact" className={navLinkClass(isActive("/contact"))}>
            {t("nav.contact")}
          </Link>
          <div className="header-locale-bar ms-0.5 flex shrink-0 items-center gap-1 xl:ms-1 xl:gap-1.5">
            <LocaleSwitcher current={locale} />
            <GoogleTranslateWidget />
          </div>
        </div>
      </div>

      {/* Mobile — logo, then one-line burger | search | Book */}
      <div className={cn("mx-auto flex max-w-7xl flex-col px-3 lg:hidden", HEADER_GAP)}>
        <div className="flex justify-center">{brandMark}</div>
        <HeaderSearch
          catalog={catalog}
          className="w-full"
          compact
          leading={
            <button
              ref={toggleRef}
              type="button"
              className="rounded-full p-1.5 transition hover:bg-muted"
              aria-label={t("nav.menu")}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          }
          trailing={
            <Link
              href="/book"
              className="btn-primary rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap"
            >
              {t("nav.book")}
            </Link>
          }
        />
      </div>

      {open && (
        <div
          ref={menuRef}
          className="nav-panel relative z-50 max-h-[min(70dvh,calc(100dvh-9rem))] overflow-y-auto overscroll-contain border-t border-border bg-background px-4 py-4 shadow-lg [-webkit-overflow-scrolling:touch] lg:hidden"
        >
            <nav className="flex flex-col gap-0.5">
              <Link href="/" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.home")}
              </Link>

              <button
                type="button"
                className="flex items-center justify-between py-3 text-left text-base font-medium"
                onClick={() => setToursOpen((v) => !v)}
                aria-expanded={toursOpen}
              >
                {t("nav.tours")}
                <ChevronDown className={cn("h-4 w-4 transition", toursOpen && "rotate-180")} />
              </button>
              {toursOpen && (
                <div className="mb-2 ms-1 flex flex-col gap-0.5 border-s border-border ps-3">
                  <p className="pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("nav.packages")}
                  </p>
                  {packages.map((pkg) => (
                    <Link
                      key={pkg.slug}
                      href={`/packages/${pkg.slug}`}
                      onClick={closeMenu}
                      className="py-2 text-sm hover:text-primary"
                    >
                      {itemTitle(pkg, locale)}
                    </Link>
                  ))}
                  <Link href="/packages" onClick={closeMenu} className="py-2 text-sm font-medium text-primary">
                    {t("nav.viewAllPackages")} →
                  </Link>
                  <Link href="/upcoming-tours" onClick={closeMenu} className="py-2 text-sm font-medium text-primary">
                    {t("nav.upcomingTours")} →
                  </Link>
                </div>
              )}

              <button
                type="button"
                className="flex items-center justify-between py-3 text-left text-base font-medium"
                onClick={() => setDestinationsOpen((v) => !v)}
                aria-expanded={destinationsOpen}
              >
                {t("nav.destinations")}
                <ChevronDown className={cn("h-4 w-4 transition", destinationsOpen && "rotate-180")} />
              </button>
              {destinationsOpen && (
                <div className="mb-2 ms-1 flex flex-col gap-0.5 border-s border-border ps-3">
                  {destinations.map((dest) => (
                    <Link
                      key={dest.slug}
                      href={`/destinations/${dest.slug}`}
                      onClick={closeMenu}
                      className="py-2 text-sm hover:text-primary"
                    >
                      {itemTitle(dest, locale)}
                    </Link>
                  ))}
                  <Link href="/destinations" onClick={closeMenu} className="py-2 text-sm font-medium text-primary">
                    {t("nav.viewAllDestinations")} →
                  </Link>
                </div>
              )}

              <Link href="/services" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.services")}
              </Link>

              <button
                type="button"
                className="flex items-center justify-between py-3 text-left text-base font-medium"
                onClick={() => setAboutMobileOpen((v) => !v)}
                aria-expanded={aboutMobileOpen}
              >
                {t("nav.about")}
                <ChevronDown className={cn("h-4 w-4 transition", aboutMobileOpen && "rotate-180")} />
              </button>
              {aboutMobileOpen && (
                <div className="mb-2 ms-1 flex flex-col gap-0.5 border-s border-border ps-3">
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

              <Link href="/blog" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.articles")}
              </Link>
              <Link href="/faq" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.faq")}
              </Link>
              <Link href="/contact" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.contact")}
              </Link>
              <Link href="/book" onClick={closeMenu} className="py-3 text-base font-medium text-primary">
                {t("nav.book")}
              </Link>

              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-4">
                <LocaleSwitcher current={locale} />
                <GoogleTranslateWidget />
              </div>
            </nav>
          </div>
      )}
    </header>
  );
}

function LocaleSwitcher({ current }: { current: Locale }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Language</span>
      <select
        value={current}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as Locale;
          startTransition(() => {
            router.replace(pathname, { locale: next });
          });
        }}
        className="appearance-none rounded-full border border-border bg-background py-1 pe-6 ps-2 text-[11px] font-semibold text-foreground outline-none transition hover:border-primary focus:border-primary disabled:opacity-60 xl:py-1.5 xl:pe-7 xl:ps-3 xl:text-xs"
        aria-label="Language"
      >
        {(Object.keys(localeShortLabels) as Locale[]).map((locale) => (
          <option key={locale} value={locale}>
            {localeShortLabels[locale]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-2 h-3.5 w-3.5 text-muted-foreground" aria-hidden />
    </label>
  );
}
