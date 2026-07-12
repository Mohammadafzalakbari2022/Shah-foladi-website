"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeLabels, type Locale } from "@/i18n/config";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { SocialLinks } from "./social-links";
import type { SiteSettings } from "@/lib/site-settings";

const DEFAULT_LOGO = "/brand/logo-source.png";

const navItems = [
  "packages",
  "destinations",
  "hotels",
  "guides",
  "itineraries",
  "blog",
  "gallery",
  "about",
  "contact",
] as const;

export function SiteHeader({ logoUrl, settings }: { logoUrl?: string | null; settings?: SiteSettings }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const logo = logoUrl || DEFAULT_LOGO;

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image src={logo} alt="Shah Foladi Travel" width={40} height={40} className="rounded-md object-contain" />
          <div className="space-y-0.5">
            <p className="text-lg font-semibold tracking-tight">{t("brand")}</p>
            <p className="text-xs text-muted-foreground">{t("tagline")}</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item}
              href={`/${item}`}
              className={cn(
                "text-sm transition hover:text-primary",
                pathname.startsWith(`/${item}`) && "font-medium text-primary",
              )}
            >
              {t(`nav.${item}`)}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LocaleSwitcher current={locale} />
          <ThemeToggle />
          <Link
            href="/book"
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {t("nav.book")}
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link key={item} href={`/${item}`} onClick={() => setOpen(false)}>
                {t(`nav.${item}`)}
              </Link>
            ))}
            <Link href="/book" onClick={() => setOpen(false)} className="font-medium">
              {t("nav.book")}
            </Link>
            <LocaleSwitcher current={locale} />
            <ThemeToggle />
            {settings && <SocialLinks settings={settings} variant="compact" className="pt-2" />}
          </nav>
        </div>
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
          className={cn(
            "rounded-full px-2 py-1",
            current === locale && "bg-primary text-primary-foreground",
          )}
        >
          {localeLabels[locale]}
        </Link>
      ))}
    </div>
  );
}
