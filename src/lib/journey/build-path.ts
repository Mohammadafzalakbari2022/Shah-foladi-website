export const SCROLL_VH_PER_LEG = 100;

export type JourneyStopPoint = {
  map_x: number;
  map_y: number;
  sort_order: number;
};

/** Build a smooth curved SVG path through province stops */
export function buildJourneyPath(stops: JourneyStopPoint[]): string {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  if (sorted.length < 2) return "";

  const pts = sorted.map((s) => ({ x: Number(s.map_x), y: Number(s.map_y) }));
  let d = `M ${pts[0].x} ${pts[0].y}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2 - Math.abs(b.x - a.x) * 0.15;
    d += ` Q ${cx} ${cy} ${b.x} ${b.y}`;
  }

  return d;
}

export function journeyScrollHeight(stopCount: number, vhPerLeg = SCROLL_VH_PER_LEG): number {
  return Math.max(stopCount - 1, 1) * vhPerLeg;
}

export function activeStopIndex(progress: number, stopCount: number): number {
  if (stopCount <= 1) return 0;
  const idx = Math.round(progress * (stopCount - 1));
  return Math.min(Math.max(idx, 0), stopCount - 1);
}

/** Simplified stylized Afghanistan silhouette for SVG overlay */
export const AFGHANISTAN_MAP_PATH =
  "M 62 18 L 78 22 L 88 35 L 85 52 L 72 68 L 55 78 L 38 72 L 22 58 L 18 42 L 25 28 L 42 20 L 55 16 Z";
