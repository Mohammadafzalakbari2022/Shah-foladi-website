"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ProvinceGroup } from "@/lib/package-groups";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export function PackageDropdown({ groups }: { groups: ProvinceGroup[] }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeProvince = groups.find((g) => g.provinceSlug === selectedProvince) ?? groups[0];

  const openMenu = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
    if (!selectedProvince && groups.length > 0) {
      setSelectedProvince(groups[0].provinceSlug);
    }
  }, [groups, selectedProvince]);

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

  if (groups.length === 0) {
    return (
      <Link
        href="/packages"
        className={cn(
          "text-sm transition hover:text-primary",
        )}
      >
        {t("nav.packages")}
      </Link>
    );
  }

  return (
    <>
      {/* Desktop */}
      <div ref={containerRef} className="relative hidden lg:block" onMouseEnter={openMenu} onMouseLeave={scheduleClose}>
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            if (!selectedProvince && groups.length > 0) setSelectedProvince(groups[0].provinceSlug);
          }}
          className={cn(
            "flex items-center gap-1 text-sm transition hover:text-primary",
            open && "font-medium text-primary",
          )}
          aria-expanded={open}
          aria-haspopup="true"
        >
          {t("nav.packages")}
          <ChevronDown className={cn("h-3 w-3 transition", open && "rotate-180")} />
        </button>

        {open && activeProvince && (
          <div
            role="menu"
            className="absolute top-full z-50 mt-2 flex w-[min(95vw,720px)] gap-0 rounded-2xl border border-border bg-background shadow-xl"
            onMouseEnter={cancelClose}
            onMouseLeave={scheduleClose}
          >
            {/* Province sidebar */}
            <div className="w-40 shrink-0 space-y-0.5 border-e border-border p-2">
              {groups.map((g) => (
                <button
                  key={g.provinceSlug}
                  type="button"
                  onMouseEnter={() => setSelectedProvince(g.provinceSlug)}
                  onClick={() => setSelectedProvince(g.provinceSlug)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-start text-sm transition",
                    g.provinceSlug === selectedProvince
                      ? "bg-primary/10 font-medium text-primary"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {g.provinceName}
                </button>
              ))}
            </div>

            {/* Destination grid */}
            <div className="flex min-h-[200px] flex-1 flex-col p-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeProvince.destinations.map((dest) => (
                  <Link
                    key={dest.slug}
                    href={`/destinations/${dest.slug}`}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className="group flex gap-3 overflow-hidden rounded-xl border border-border bg-card p-2 transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {dest.imageUrl && (
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={dest.imageUrl}
                          alt={dest.title}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-110"
                          sizes="56px"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-center">
                      <p className="text-sm font-medium leading-snug">{dest.title}</p>
                      {dest.days != null && (
                        <p className="text-xs text-muted-foreground">
                          {dest.days} {dest.days === 1 ? t("common.day") : t("common.days")}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                href="/packages"
                onClick={() => setOpen(false)}
                className="mt-3 block text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("nav.viewAllPackages")} →
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Mobile */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className={cn(
            "flex w-full items-center justify-between py-1 text-base transition",
            mobileExpanded && "font-medium text-primary",
          )}
        >
          {t("nav.packages")}
          <ChevronDown className={cn("h-4 w-4 transition", mobileExpanded && "rotate-180")} />
        </button>
        {mobileExpanded && (
          <div className="mt-1 space-y-3 ps-3">
            {groups.map((g) => (
              <div key={g.provinceSlug}>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {g.provinceName}
                </p>
                <div className="mt-1 space-y-1">
                  {g.destinations.map((dest) => (
                    <Link
                      key={dest.slug}
                      href={`/destinations/${dest.slug}`}
                      className="flex items-center gap-2 py-1 text-sm text-foreground/80"
                    >
                      {dest.title}
                      {dest.days != null && (
                        <span className="text-xs text-muted-foreground">
                          ({dest.days} {dest.days === 1 ? t("common.day") : t("common.days")})
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link href="/packages" className="block text-sm font-medium text-primary">
              {t("nav.viewAllPackages")} →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
