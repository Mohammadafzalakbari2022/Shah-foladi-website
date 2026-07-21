"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/config";
import type { NavTourItem } from "@/lib/nav-types";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

function itemTitle(item: NavTourItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

function NavDropdown({
  label,
  active,
  inline,
  children,
}: {
  label: string;
  active?: boolean;
  inline?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className={cn("nav-trigger", inline && "nav-trigger--inline", active && "nav-trigger-active")}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ChevronDown className={cn("h-3 w-3 transition", open && "rotate-180")} />
      </button>
      {open ? (
        <div className="nav-panel absolute start-0 top-[calc(100%+0.35rem)] z-50 min-w-[13rem] rounded-2xl border p-2 shadow-xl">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function DropdownLink({ href, children, onNavigate }: { href: string; children: ReactNode; onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="block rounded-xl px-3 py-2 text-sm transition hover:bg-primary/8 hover:text-primary"
    >
      {children}
    </Link>
  );
}

export function HeaderDesktopNav({
  packages,
  destinations,
  inline = false,
}: {
  packages: NavTourItem[];
  destinations: NavTourItem[];
  inline?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();

  const isActive = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

  return (
    <nav
        className={cn(
          "inline-flex items-center gap-0.5",
          inline ? "hidden gap-0.5 lg:flex lg:flex-nowrap" : "hidden flex-wrap justify-center gap-1 lg:flex",
        )}
      aria-label={t("nav.menu")}
    >
      <Link
        href="/"
        className={cn("nav-trigger", inline && "nav-trigger--inline", pathname === "/" && "nav-trigger-active")}
      >
        {t("nav.home")}
      </Link>

      <NavDropdown
        label={t("nav.tours")}
        inline={inline}
        active={isActive("/packages") || isActive("/upcoming-tours")}
      >
        {packages.slice(0, 8).map((pkg) => (
          <DropdownLink key={pkg.slug} href={`/packages/${pkg.slug}`}>
            {itemTitle(pkg, locale)}
          </DropdownLink>
        ))}
        <DropdownLink href="/packages">{t("nav.viewAllPackages")} →</DropdownLink>
        <DropdownLink href="/upcoming-tours">{t("nav.upcomingTours")} →</DropdownLink>
      </NavDropdown>

      <NavDropdown label={t("nav.destinations")} inline={inline} active={isActive("/destinations")}>
        {destinations.slice(0, 8).map((dest) => (
          <DropdownLink key={dest.slug} href={`/destinations/${dest.slug}`}>
            {itemTitle(dest, locale)}
          </DropdownLink>
        ))}
        <DropdownLink href="/destinations">{t("nav.viewAllDestinations")} →</DropdownLink>
      </NavDropdown>

      <Link
        href="/services"
        className={cn("nav-trigger", inline && "nav-trigger--inline", isActive("/services") && "nav-trigger-active")}
      >
        {t("nav.services")}
      </Link>

      <NavDropdown
        label={t("nav.about")}
        inline={inline}
        active={isActive("/about") || isActive("/team") || isActive("/gallery")}
      >
        <DropdownLink href="/about">{t("nav.aboutUs")}</DropdownLink>
        <DropdownLink href="/team">{t("nav.team")}</DropdownLink>
        <DropdownLink href="/gallery">{t("nav.gallery")}</DropdownLink>
      </NavDropdown>

      <Link
        href="/contact"
        className={cn("nav-trigger", inline && "nav-trigger--inline", isActive("/contact") && "nav-trigger-active")}
      >
        {t("nav.contact")}
      </Link>
    </nav>
  );
}
