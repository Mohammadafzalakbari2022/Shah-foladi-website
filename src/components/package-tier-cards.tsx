"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { formatCatalogPriceLabel } from "@/lib/catalog-price-display";
import {
  hasVipTier,
  parseIncludesList,
  tierIncludes,
  type PackageTier,
} from "@/lib/package-tiers";

export type PackageTierData = {
  price_from?: number | null;
  vip_price?: number | null;
  price_currency?: string | null;
  standard_includes?: unknown;
  vip_includes?: unknown;
  includes?: unknown;
};

type PackageTierCardsProps = {
  pkg: PackageTierData;
  locale: string;
  selectedTier?: PackageTier | null;
  onSelectTier?: (tier: PackageTier) => void;
  selectable?: boolean;
  className?: string;
};

function TierCard({
  tier,
  title,
  priceLabel,
  items,
  selected,
  selectable,
  onSelect,
}: {
  tier: PackageTier;
  title: string;
  priceLabel: string | null;
  items: string[];
  selected: boolean;
  selectable: boolean;
  onSelect?: (tier: PackageTier) => void;
}) {
  const body = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        {priceLabel ? (
          <p className="text-lg font-semibold text-secondary">{priceLabel}</p>
        ) : null}
      </div>
      {items.length > 0 ? (
        <ul className="mt-4 list-disc space-y-1.5 ps-5 text-sm text-muted-foreground">
          {items.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">—</p>
      )}
    </>
  );

  if (!selectable) {
    return (
      <article className="rounded-3xl border border-border bg-card p-6 md:p-8">{body}</article>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect?.(tier)}
      className={cn(
        "w-full rounded-3xl border bg-card p-6 text-start transition md:p-8",
        selected
          ? "border-primary ring-2 ring-primary/25"
          : "border-border hover:border-primary/40",
      )}
    >
      {body}
    </button>
  );
}

export function PackageTierCards({
  pkg,
  locale,
  selectedTier = "standard",
  onSelectTier,
  selectable = false,
  className,
}: PackageTierCardsProps) {
  const t = useTranslations("packageDetail");
  const tc = useTranslations("common");
  const showVip = hasVipTier(pkg.vip_price);
  const standardItems = tierIncludes("standard", pkg.standard_includes, pkg.vip_includes, pkg.includes);
  const vipItems = tierIncludes("vip", pkg.standard_includes, pkg.vip_includes, pkg.includes);
  const currency = pkg.price_currency ?? "USD";

  const standardPrice = formatCatalogPriceLabel(
    pkg.price_from,
    currency,
    tc("from"),
    locale,
  );
  const vipPrice = showVip
    ? formatCatalogPriceLabel(pkg.vip_price, currency, tc("from"), locale)
    : null;

  if (!showVip && standardItems.length === 0 && !pkg.price_from) {
    return null;
  }

  return (
    <div className={cn("grid gap-6", showVip ? "md:grid-cols-2" : "max-w-xl", className)}>
      <TierCard
        tier="standard"
        title={t("standardTier")}
        priceLabel={standardPrice}
        items={standardItems}
        selected={selectedTier === "standard"}
        selectable={selectable && showVip}
        onSelect={onSelectTier}
      />
      {showVip ? (
        <TierCard
          tier="vip"
          title={t("vipTier")}
          priceLabel={vipPrice}
          items={vipItems.length > 0 ? vipItems : standardItems}
          selected={selectedTier === "vip"}
          selectable={selectable}
          onSelect={onSelectTier}
        />
      ) : null}
    </div>
  );
}

export function packageTierFromOffer(offer: PackageTierData | null | undefined) {
  if (!offer) return { showVip: false, standardItems: [] as string[], vipItems: [] as string[] };
  return {
    showVip: hasVipTier(offer.vip_price),
    standardItems: tierIncludes("standard", offer.standard_includes, offer.vip_includes, offer.includes),
    vipItems: tierIncludes("vip", offer.standard_includes, offer.vip_includes, offer.includes),
  };
}

export { parseIncludesList, hasVipTier };
