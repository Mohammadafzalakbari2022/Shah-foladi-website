"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ChevronDown, Menu, X } from "lucide-react";
import { PackageDropdown, type NavTourItem } from "./package-dropdown";
import { HeaderSearch } from "./header-search";
import type { CatalogItem } from "@/lib/catalog-search";

/** Transparent master logo — overridden when Admin uploads a logo. */
const DEFAULT_LOGO = "/brand/logo-transparent.png";

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

function navLinkClass(active: boolean) {
  return cn(
    "whitespace-nowrap text-[13px] font-semibold tracking-wide transition hover:text-primary",
    active ? "text-primary" : "text-foreground/85",
  );
}

export function SiteHeader({
  logoUrl,
  packages = [],
  upcoming = [],
  catalog = [],
}: {
  logoUrl?: string | null;
  packages?: NavTourItem[];
  upcoming?: NavTourItem[];
  catalog?: CatalogItem[];
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toursOpen, setToursOpen] = useState(false);
  const [aboutMobileOpen, setAboutMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logo = logoUrl || DEFAULT_LOGO;

  const closeMenu = () => {
    setOpen(false);
    setAboutOpen(false);
    setToursOpen(false);
    setAboutMobileOpen(false);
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

  const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-[rgba(224,215,201,0.96)] backdrop-blur">
      {/* Desktop — Peace Hope centered logo chrome */}
      <div className="mx-auto hidden max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3 lg:grid lg:px-6">
        <nav className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <Link href="/" className={navLinkClass(pathname === "/" || pathname === "")}>
            {t("nav.home")}
          </Link>
          <PackageDropdown packages={packages} upcoming={upcoming} />
          <Link href="/destinations" className={navLinkClass(isActive("/destinations"))}>
            {t("nav.destinations")}
          </Link>
          <Link href="/services" className={navLinkClass(isActive("/services"))}>
            {t("nav.services")}
          </Link>
        </nav>

        <Link href="/" className="mx-2 flex flex-col items-center justify-center">
          <Image
            src={logo}
            alt="Shah Foladi Travel"
            width={120}
            height={120}
            className="h-[72px] w-auto object-contain"
            priority
          />
        </Link>

        <div className="flex flex-wrap items-center justify-start gap-x-4 gap-y-2">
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
          <HeaderSearch catalog={catalog} className="ms-1 w-[200px]" compact />
          <LocaleSwitcher current={locale} />
          <Link href="/book" className="btn-primary rounded-full px-4 py-2 text-sm font-medium">
            {t("nav.book")}
          </Link>
        </div>
      </div>

      {/* Mobile top bar — centered logo */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:hidden">
        <button
          ref={toggleRef}
          type="button"
          className="rounded-lg p-2 transition hover:bg-muted"
          aria-label={t("nav.menu")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link href="/" className="flex flex-1 justify-center" onClick={closeMenu}>
          <Image
            src={logo}
            alt="Shah Foladi Travel"
            width={96}
            height={96}
            className="h-14 w-auto object-contain"
            priority
          />
        </Link>

        <Link href="/book" className="btn-primary rounded-full px-3 py-2 text-xs font-medium">
          {t("nav.book")}
        </Link>
      </div>

      {open && (
        <>
          <div className="fixed inset-0 top-[73px] z-40 bg-black/40 lg:hidden" aria-hidden onClick={closeMenu} />
          <div
            ref={menuRef}
            className="fixed inset-x-0 top-[73px] z-50 max-h-[calc(100dvh-73px)] overflow-y-auto border-t border-border bg-background px-4 py-4 shadow-lg lg:hidden"
          >
            <HeaderSearch catalog={catalog} className="mb-4 w-full" />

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

              <Link href="/destinations" onClick={closeMenu} className="py-3 text-base font-medium">
                {t("nav.destinations")}
              </Link>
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
