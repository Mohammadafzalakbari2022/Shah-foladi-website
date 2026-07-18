"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ChevronDown, Menu, X } from "lucide-react";
import { SocialLinks } from "./social-links";
import { PackageDropdown } from "./package-dropdown";
import type { ProvinceGroup } from "@/lib/package-groups";
import type { SiteSettings } from "@/lib/site-settings";

const DEFAULT_LOGO = "/brand/logo-source.png";

export function SiteHeader({
  logoUrl,
  settings,
  groups = [],
}: {
  logoUrl?: string | null;
  settings?: SiteSettings;
  groups?: ProvinceGroup[];
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toursOpen, setToursOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const logo = logoUrl || DEFAULT_LOGO;

  const closeMenu = () => {
    setOpen(false);
    setAboutOpen(false);
    setToursOpen(false);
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
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="flex items-center gap-3" onClick={closeMenu}>
          <Image src={logo} alt="Shah Foladi Travel" width={40} height={40} className="rounded-md object-contain" />
          <div className="space-y-0.5">
            <p className="text-lg font-semibold tracking-tight">{t("brand")}</p>
            <p className="text-xs text-muted-foreground">{t("tagline")}</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          <PackageDropdown groups={groups} />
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
          <LocaleSwitcher current={locale} />
          <ThemeToggle />
          <Link href="/book" className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            {t("nav.book")}
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="rounded-lg p-2 transition hover:bg-muted lg:hidden"
          aria-label={t("nav.menu")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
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
              <button
                type="button"
                className="flex items-center justify-between py-2.5 text-left text-base"
                onClick={() => setToursOpen((v) => !v)}
              >
                {t("nav.tours")}
                <ChevronDown className={cn("h-4 w-4 transition", toursOpen && "rotate-180")} />
              </button>
              {toursOpen && (
                <div className="mb-2 ms-2 flex flex-col gap-1 border-s border-border ps-3">
                  <Link href="/packages" onClick={closeMenu} className="py-2 text-sm">
                    {t("nav.packages")}
                  </Link>
                  <Link href="/upcoming-tours" onClick={closeMenu} className="py-2 text-sm">
                    {t("nav.upcomingTours")}
                  </Link>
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
                <ThemeToggle />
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
