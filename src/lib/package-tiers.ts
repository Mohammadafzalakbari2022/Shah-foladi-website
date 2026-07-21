export type PackageTier = "standard" | "vip";

export function parseIncludesList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map(String).map((s) => s.trim()).filter(Boolean);
}

export function hasVipTier(vipPrice: unknown): boolean {
  return typeof vipPrice === "number" && Number.isFinite(vipPrice) && vipPrice > 0;
}

export function tierPrice(
  tier: PackageTier,
  standardPrice: number | null | undefined,
  vipPrice: number | null | undefined,
): number | null {
  if (tier === "vip" && hasVipTier(vipPrice)) return vipPrice ?? null;
  return typeof standardPrice === "number" && standardPrice > 0 ? standardPrice : null;
}

export function tierIncludes(
  tier: PackageTier,
  standardIncludes: unknown,
  vipIncludes: unknown,
  legacyIncludes?: unknown,
): string[] {
  const standard = parseIncludesList(standardIncludes);
  if (standard.length > 0) {
    return tier === "vip" ? parseIncludesList(vipIncludes) : standard;
  }
  const legacy = parseIncludesList(legacyIncludes);
  return tier === "vip" ? parseIncludesList(vipIncludes) : legacy;
}

export function tierLabelKey(tier: PackageTier): "standard" | "vip" {
  return tier;
}

export function packageTierLabel(tier: string | null | undefined): string | null {
  if (tier === "vip") return "VIP";
  if (tier === "standard") return "Standard";
  return null;
}
