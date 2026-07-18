"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { localeShortLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ChevronDown, Menu, X } from "lucide-react";
import { PackageDropdown, type NavTourItem } from "./package-dropdown";
import { DestinationsDropdown } from "./destinations-dropdown";
import { HeaderSearch } from "./header-search";
import type { CatalogItem } from "@/lib/catalog-search";

/** Transparent master logo — overridden when Admin uploads a logo. */
const DEFAULT_LOGO = "/brand/logo-transparent.png";

function resolveLogoSrc(logoUrl?: string | null) {
  // next/image rejects local paths with query strings unless localPatterns allow them.
  const cleaned = logoUrl?.split("?")[0]?.trim() || "";
  if (!cleaned || cleaned.includes("/brand/logo")) return DEFAULT_LOGO;
  return cleaned;
}

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

function navLinkClass(active: boolean) {
  return cn(
    "whitespace-nowrap text-[14px] font-semibold tracking-wide transition hover:text-primary",
    active ? "text-primary" : "text-foreground/85",
  );
}

/**
 * One shared rhythm for: top padding ↔ logo ↔ tagline ↔ search.
 * Keep this tiny — same gap everywhere in the header stack.
 */
const HEADER_GAP = "gap-1";
const HEADER_PAD_Y = "pt-0.5 pb-1";

function BrandMark({
  logo,
  compact = false,
  onClick,
}: {
  logo: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  const t = useTranslations();
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn("inline-flex flex-col items-center justify-center", HEADER_GAP)}
      aria-label={t("brand")}
    >
      {/* Clip box shorter than the image so transparent PNG padding is cropped away */}
      <span
        className={cn(
          "relative flex w-auto items-end justify-center overflow-hidden leading-none",
          compact ? "h-[5.25rem] w-[10.5rem] sm:h-[5.75rem] sm:w-[11.5rem]" : "h-[5rem] w-[10rem] xl:h-[5.5rem] xl:w-[11rem]",
        )}
      >
        <Image
          src={logo}
          alt={t("brand")}
          width={compact ? 420 : 400}
          height={compact ? 420 : 400}
          className={cn(
            "absolute bottom-0 left-1/2 w-auto max-w-none -translate-x-1/2 object-contain object-bottom",
            compact ? "h-[11.5rem] sm:h-[12.25rem]" : "h-[11rem] xl:h-[12rem]",
          )}
          priority
        />
      </span>
      <span
        className={cn(
          "-mt-1 rounded-md bg-[color-mix(in_srgb,var(--primary)_88%,#2a2a2a)] px-2 py-0.5 text-center font-semibold uppercase leading-none tracking-[0.12em] text-primary-foreground shadow-sm",
          compact ? "max-w-[13rem] text-[8px]" : "max-w-[15rem] text-[9px] xl:text-[10px]",
        )}
      >
        {t("tagline")}
      </span>
    </Link>
  );
}

export function SiteHeader({
  logoUrl,
  packages = [],
  upcoming = [],
  destinations = [],
  catalog = [],
}: {
  logoUrl?: string | null;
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
  const logo = resolveLogoSrc(logoUrl);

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
      {/* Desktop — centered logo + tagline + search (Book inside search pill) */}
      <div
        className={cn(
          "mx-auto hidden max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-4 lg:grid lg:px-6",
          HEADER_PAD_Y,
        )}
      >
        <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
          <Link href="/" className={navLinkClass(pathname === "/" || pathname === "")}>
            {t("nav.home")}
          </Link>
          <PackageDropdown packages={packages} upcoming={upcoming} />
          <DestinationsDropdown destinations={destinations} />
          <Link href="/services" className={navLinkClass(isActive("/services"))}>
            {t("nav.services")}
          </Link>
        </nav>

        <div className={cn("mx-3 flex w-[360px] flex-col items-center xl:w-[400px]", HEADER_GAP)}>
          <BrandMark logo={logo} />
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

        <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-1">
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
          <Link href="/blog" className={navLinkClass(isActive("/blog"))}>
            {t("nav.articles")}
          </Link>
          <Link href="/faq" className={navLinkClass(isActive("/faq"))}>
            {t("nav.faq")}
          </Link>
          <Link href="/contact" className={navLinkClass(isActive("/contact"))}>
            {t("nav.contact")}
          </Link>
          <LocaleSwitcher current={locale} />
        </div>
      </div>

      {/* Mobile — logo + tagline, then one-line burger | search | Book */}
      <div
        className={cn(
          "mx-auto flex max-w-7xl flex-col px-3 lg:hidden",
          HEADER_GAP,
          HEADER_PAD_Y,
        )}
      >
        <div className="flex justify-center">
          <BrandMark logo={logo} compact onClick={closeMenu} />
        </div>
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
          className="relative z-50 max-h-[min(70dvh,calc(100dvh-9rem))] overflow-y-auto overscroll-contain border-t border-border bg-background px-4 py-4 shadow-lg [-webkit-overflow-scrolling:touch] lg:hidden"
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

              <div className="mt-3 border-t border-border pt-4">
                <LocaleSwitcher current={locale} />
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
        className="appearance-none rounded-full border border-border bg-background py-1.5 pe-7 ps-3 text-xs font-semibold tracking-wide text-foreground outline-none transition hover:border-primary focus:border-primary disabled:opacity-60"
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
