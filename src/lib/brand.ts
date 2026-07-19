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
  heightRem: 8.5,
  widthRem: 9.5,
  /** Outer display box — 8.5rem × 9.5rem */
  className: "h-[8.5rem] w-[9.5rem]",
  /**
   * Scale from the bottom so transparent PNG padding does not leave a
   * large empty band between the mark and the search bar.
   */
  imageClassName:
    "h-full w-full origin-bottom scale-[1.4] object-contain object-bottom",
} as const;
