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
   * Scale up inside the box so transparent padding in uploaded PNGs
   * does not read as empty space above/below the mark.
   */
  imageClassName: "h-full w-full origin-center scale-[1.32] object-contain",
} as const;
