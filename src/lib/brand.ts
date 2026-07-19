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

/**
 * Fixed logo frame for header and admin upload preview.
 * Height matches logo-header.png (480×414) so object-contain leaves no empty bands.
 */
export const LOGO_FRAME = {
  heightRem: 8.19375, // 9.5 × 414/480
  widthRem: 9.5,
  /** Outer display box — aspect-matched to the mark (no letterboxing) */
  className: "h-[8.19375rem] w-[9.5rem]",
  /** Show the whole mark; no margin/padding; block avoids inline baseline gap */
  imageClassName: "m-0 block h-full w-full p-0 object-contain object-center",
} as const;
