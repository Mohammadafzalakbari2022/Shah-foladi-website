/**
 * Canonical Shah Foladi / Peace Hope brand palette.
 * Used as CSS defaults, admin color fallbacks, and DB coalescing.
 */
export const BRAND_COLORS = {
  primary: "#cb9274",
  secondary: "#a8755a",
  accent: "#e0d7c9",
} as const;

export type BrandColorKey = keyof typeof BRAND_COLORS;

/** Fixed logo frame (height × width) for header and admin upload preview. */
export const LOGO_FRAME = {
  heightRem: 6,
  widthRem: 7,
  /** Tailwind classes for the 6rem × 7rem display box */
  className: "h-[6rem] w-[7rem]",
} as const;
