"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ContentCard } from "@/components/content-card";
import { ScrollReveal } from "@/components/scroll-reveal";
import { AFGHAN_PROVINCES } from "@/lib/provinces";
import {
  filterCatalog,
  uniqueProvinces,
  type CatalogFilters,
  type CatalogItem,
} from "@/lib/catalog-search";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

function titleFor(item: CatalogItem, locale: Locale) {
  if (locale === "dari" && item.title_dari) return item.title_dari;
  if (locale === "ps" && item.title_pashto) return item.title_pashto;
  return item.title_en;
}

function summaryFor(item: CatalogItem, locale: Locale) {
  if (locale === "dari" && item.summary_dari) return item.summary_dari;
  if (locale === "ps" && item.summary_pashto) return item.summary_pashto;
  return item.summary_en ?? "";
}

export function CatalogBrowser({
  items,
  initialQuery = "",
  showDuration = true,
  showPrice = true,
  showProvince = true,
  emptyKey = "search.noResults",
}: {
  items: CatalogItem[];
  initialQuery?: string;
  showDuration?: boolean;
  showPrice?: boolean;
  showProvince?: boolean;
  emptyKey?: string;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const [query, setQuery] = useState(initialQuery);
  const [duration, setDuration] = useState<CatalogFilters["duration"]>("any");
  const [price, setPrice] = useState<CatalogFilters["price"]>("any");
  const [province, setProvince] = useState("all");

  const provinces = useMemo(() => {
    const slugs = uniqueProvinces(items);
    return slugs.map((slug) => ({
      slug,
      name: AFGHAN_PROVINCES.find((p) => p.slug === slug)?.name ?? slug,
    }));
  }, [items]);

  const filtered = useMemo(
    () =>
      filterCatalog(
        items,
        {
          query,
          duration: showDuration ? duration : "any",
          price: showPrice ? price : "any",
          province: showProvince ? province : "all",
        },
        locale,
      ),
    [items, query, duration, price, province, locale, showDuration, showPrice, showProvince],
  );

  return (
    <div>
      <div className="mb-8 space-y-4 rounded-3xl border border-border bg-card p-4 md:p-5">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t("search.label")}
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("search.placeholder")}
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2"
          />
        </label>

        <div className="flex flex-wrap gap-3">
          {showDuration && (
            <FilterSelect
              label={t("search.duration")}
              value={duration ?? "any"}
              onChange={(v) => setDuration(v as CatalogFilters["duration"])}
              options={[
                { value: "any", label: t("search.any") },
                { value: "short", label: t("search.durationShort") },
                { value: "medium", label: t("search.durationMedium") },
                { value: "long", label: t("search.durationLong") },
              ]}
            />
          )}
          {showPrice && (
            <FilterSelect
              label={t("search.price")}
              value={price ?? "any"}
              onChange={(v) => setPrice(v as CatalogFilters["price"])}
              options={[
                { value: "any", label: t("search.any") },
                { value: "budget", label: t("search.priceBudget") },
                { value: "mid", label: t("search.priceMid") },
                { value: "premium", label: t("search.pricePremium") },
              ]}
            />
          )}
          {showProvince && provinces.length > 0 && (
            <FilterSelect
              label={t("search.province")}
              value={province}
              onChange={setProvince}
              options={[
                { value: "all", label: t("search.any") },
                ...provinces.map((p) => ({ value: p.slug, label: p.name })),
              ]}
            />
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          {t("search.resultsCount", { count: filtered.length })}
        </p>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-16 text-center text-muted-foreground">
          {t(emptyKey)}
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item, i) => (
            <ScrollReveal
              key={`${item.kind}-${item.slug}`}
              delay={(i % 6) * 70}
              variant={i % 3 === 0 ? "scale" : i % 3 === 1 ? "slide" : "rise"}
            >
              <ContentCard
                href={item.href}
                title={titleFor(item, locale)}
                summary={summaryFor(item, locale)}
                imageUrl={item.image_url}
                meta={
                  item.route_label ||
                  (item.duration_days != null
                    ? `${item.duration_days} ${t("common.days")}${item.price_from != null ? ` · $${item.price_from}` : ""}`
                    : undefined)
                }
                cta={t("common.learnMore")}
              />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="min-w-[140px] flex-1">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-primary/30 focus:ring-2",
        )}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
