"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { filterCatalog, type CatalogItem } from "@/lib/catalog-search";
import type { Locale } from "@/i18n/config";

function titleFor(item: CatalogItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

const KIND_LABEL: Record<CatalogItem["kind"], string> = {
  package: "packages",
  upcoming: "upcomingTours",
  destination: "destinations",
};

export function SiteSearch({ catalog }: { catalog: CatalogItem[] }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"all" | CatalogItem["kind"]>("all");
  const rootRef = useRef<HTMLDivElement>(null);

  const results = useMemo(
    () => filterCatalog(catalog, { query, kind }, locale).slice(0, 12),
    [catalog, query, kind, locale],
  );

  const grouped = useMemo(() => {
    const map: Record<CatalogItem["kind"], CatalogItem[]> = {
      package: [],
      upcoming: [],
      destination: [],
    };
    for (const item of results) map[item.kind].push(item);
    return map;
  }, [results]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const goToResults = () => {
    const q = query.trim();
    setOpen(false);
    if (kind === "destination") {
      router.push(q ? `/destinations?q=${encodeURIComponent(q)}` : "/destinations");
      return;
    }
    if (kind === "upcoming") {
      router.push(q ? `/upcoming-tours?q=${encodeURIComponent(q)}` : "/upcoming-tours");
      return;
    }
    router.push(q ? `/packages?q=${encodeURIComponent(q)}` : "/packages");
  };

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    goToResults();
  };

  return (
    <div ref={rootRef} className="relative w-full max-w-xs">
      <form onSubmit={submit} className="flex items-center gap-1 rounded-full border border-border bg-background px-2 py-1">
        <Search className="ms-1 h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={t("search.placeholder")}
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          aria-label={t("search.placeholder")}
        />
        {query && (
          <button
            type="button"
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            onClick={() => setQuery("")}
            aria-label={t("search.clear")}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {open && (
        <div className="absolute end-0 top-full z-50 mt-2 w-[min(92vw,380px)] rounded-2xl border border-border bg-background p-3 shadow-xl">
          <div className="mb-3 flex flex-wrap gap-1">
            {(["all", "package", "upcoming", "destination"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs transition",
                  kind === k ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                )}
              >
                {k === "all" ? t("search.all") : t(`nav.${KIND_LABEL[k]}`)}
              </button>
            ))}
          </div>

          {results.length === 0 ? (
            <p className="px-1 py-4 text-sm text-muted-foreground">{t("search.noResults")}</p>
          ) : (
            <div className="max-h-80 space-y-3 overflow-y-auto">
              {(["package", "upcoming", "destination"] as const).map((section) => {
                const rows = grouped[section];
                if (!rows.length) return null;
                return (
                  <div key={section}>
                    <p className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {t(`nav.${KIND_LABEL[section]}`)}
                    </p>
                    <ul className="space-y-0.5">
                      {rows.map((item) => (
                        <li key={`${item.kind}-${item.slug}`}>
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-2 py-2 text-sm hover:bg-muted hover:text-primary"
                          >
                            {titleFor(item, locale)}
                            {item.route_label ? (
                              <span className="mt-0.5 block text-xs text-muted-foreground">{item.route_label}</span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={goToResults}
            className="mt-3 w-full rounded-full border border-border px-3 py-2 text-sm font-medium text-primary hover:bg-muted"
          >
            {t("search.viewAll")}
          </button>
        </div>
      )}
    </div>
  );
}
