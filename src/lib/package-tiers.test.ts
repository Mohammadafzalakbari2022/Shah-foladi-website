import { describe, expect, it } from "vitest";
import { hasVipTier, parseIncludesList, tierIncludes, tierPrice, packageTierLabel } from "@/lib/package-tiers";

describe("package-tiers", () => {
  it("detects VIP when price is positive", () => {
    expect(hasVipTier(1200)).toBe(true);
    expect(hasVipTier(null)).toBe(false);
    expect(hasVipTier(0)).toBe(false);
  });

  it("returns tier-specific includes with legacy fallback", () => {
    const legacy = ["Guide"];
    const standard = ["Hotel", "Breakfast"];
    const vip = ["Luxury hotel", "Private guide"];

    expect(tierIncludes("standard", standard, vip, legacy)).toEqual(standard);
    expect(tierIncludes("vip", standard, vip, legacy)).toEqual(vip);
    expect(tierIncludes("standard", [], [], legacy)).toEqual(legacy);
  });

  it("resolves tier price", () => {
    expect(tierPrice("standard", 800, 1200)).toBe(800);
    expect(tierPrice("vip", 800, 1200)).toBe(1200);
    expect(parseIncludesList(["a", ""])).toEqual(["a"]);
    expect(packageTierLabel("vip")).toBe("VIP");
    expect(packageTierLabel("standard")).toBe("Standard");
  });
});
