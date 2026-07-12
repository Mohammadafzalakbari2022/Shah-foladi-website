/**
 * Afghanistan country outline from Natural Earth / world.geo.json (AFG).
 * Projected with equirectangular bounds for ~90% geographic accuracy.
 */

import type { ViewBounds } from "./province-geo";

/** Geo bounds aligned to official Afghanistan polygon */
export const MAP_GEO_BOUNDS = {
  lngMin: 60.48,
  lngMax: 75.18,
  latMin: 29.32,
  latMax: 38.52,
} as const;

/** Map coordinate space width (height = 100, aspect matches lng/lat range) */
export const MAP_WIDTH = 160;

/** Simplified country boundary — 69 vertices */
export const AFGHANISTAN_OUTLINE_PATH =
  "M 7.95 31.19 L 19.05 35.32 L 27.26 33.87 L 29.54 28.94 L 38.13 27.3 L 44.26 24 L 46.43 15.31 L 55.61 13.2 L 57.31 9.34 L 62.45 12.24 L 65.73 12.58 L 71.79 12.65 L 80 14.95 L 83.33 16.27 L 91.2 12.78 L 94.87 14.88 L 98.38 9.9 L 104.89 10.13 L 106.56 8.53 L 107.71 4.15 L 112.4 0.37 L 118.29 2.84 L 117.11 6.16 L 120.4 6.68 L 119.39 15.81 L 123.7 19.37 L 127.49 17.08 L 132.32 16 L 139.1 11.14 L 146.6 11.94 L 157.82 11.96 L 159.76 15.08 L 153.42 16.3 L 147.89 18.3 L 135.4 19.57 L 123.71 21.85 L 117.36 26.58 L 119.93 31.19 L 121.18 36.6 L 115.76 41.16 L 116.21 45.34 L 113.22 49.25 L 102.86 48.91 L 107.14 56.1 L 100.21 58.85 L 95.59 65.41 L 96.19 71.94 L 91.94 75 L 87.91 73.99 L 79.59 75.4 L 78.4 78.44 L 70.3 78.42 L 64.23 84.58 L 63.85 93.83 L 49.71 98.35 L 42.13 97.39 L 39.92 99.77 L 33.42 98.39 L 22.53 100.02 L 4.29 94.46 L 14.16 84.61 L 13.27 77.61 L 5.03 75.78 L 4.18 68.88 L 0.61 60.2 L 5.26 54.25 L 0.53 52.65 L 3.52 44.74 L 7.95 31.19 Z";

const PADDING = 4;

export function countryViewBounds(padding = PADDING): ViewBounds {
  return {
    minX: -padding,
    minY: -padding,
    width: MAP_WIDTH + padding * 2,
    height: 100 + padding * 2,
  };
}

/** Container aspect ratio (width / height) for responsive layout */
export function mapContainerAspect(): number {
  return (MAP_WIDTH + PADDING * 2) / (100 + PADDING * 2);
}
