import {
  lookupProvince,
  pointToPercent,
  provinceMapPosition,
  toViewBox,
  type ViewBounds,
} from "./province-geo";
import { countryViewBounds } from "./afghanistan-outline";

export const SCROLL_VH_PER_LEG = 165;

export type JourneyStopPoint = {
  province_name: string;
  map_x: number;
  map_y: number;
  sort_order: number;
};

export type RoadWaypoint = {
  x: number;
  y: number;
  sort_order: number;
  province_name: string;
};

export type RoadOrientation = "vertical" | "horizontal";

/** Place stops on Afghanistan map (admin sort_order = travel sequence) */
export function layoutGeographicWaypoints(stops: JourneyStopPoint[]): {
  waypoints: RoadWaypoint[];
  bounds: ViewBounds;
} {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);

  const waypoints = sorted.map((stop) => {
    const geo = provinceMapPosition(stop.province_name);
    const nudgeX = (Number(stop.map_x) - 50) * 0.08;
    const nudgeY = (Number(stop.map_y) - 50) * 0.05;

    return {
      x: geo.x + nudgeX,
      y: geo.y + nudgeY,
      sort_order: stop.sort_order,
      province_name: stop.province_name,
    };
  });

  const bounds = countryViewBounds();
  return { waypoints, bounds };
}

/** @deprecated orientation ignored — geographic layout used on all screens */
export function layoutRoadWaypoints(
  stops: JourneyStopPoint[],
  _orientation: RoadOrientation = "vertical",
): RoadWaypoint[] {
  return layoutGeographicWaypoints(stops).waypoints;
}

/** Catmull-Rom → cubic Bézier for smooth geographic route (no flips at stops) */
export function buildJourneyPath(waypoints: Array<{ x: number; y: number }>): string {
  if (waypoints.length < 2) return "";
  if (waypoints.length === 2) {
    const [a, b] = waypoints;
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    return `M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`;
  }

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const p0 = waypoints[Math.max(0, i - 1)];
    const p1 = waypoints[i];
    const p2 = waypoints[i + 1];
    const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return d;
}

export function roadViewBox(bounds: ViewBounds): string {
  return toViewBox(bounds);
}

export function legDistances(waypoints: Array<{ x: number; y: number }>): number[] {
  const legs: number[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    legs.push(Math.hypot(b.x - a.x, b.y - a.y));
  }
  return legs;
}

/** Typical inter-province distance on map (~Kabul → Bamiyan) */
const REFERENCE_LEG_DISTANCE = 15;

/** Scroll length scales with geographic distance between admin-ordered stops */
export function journeyScrollHeight(
  waypoints: Array<{ x: number; y: number }>,
  vhPerLeg = SCROLL_VH_PER_LEG,
): number {
  const legs = legDistances(waypoints);
  if (legs.length === 0) return vhPerLeg;

  const total = legs.reduce((s, d) => s + (d / REFERENCE_LEG_DISTANCE) * vhPerLeg, 0);
  return Math.max(total, vhPerLeg * 0.5);
}

/** Progress thresholds at each waypoint (0–1) based on geographic leg length */
export function stopProgressThresholds(waypoints: Array<{ x: number; y: number }>): number[] {
  const legs = legDistances(waypoints);
  const total = legs.reduce((s, d) => s + d, 0) || 1;
  const thresholds = [0];
  let acc = 0;
  for (const d of legs) {
    acc += d / total;
    thresholds.push(acc);
  }
  return thresholds;
}

export function activeStopIndex(
  progress: number,
  stopCount: number,
  thresholds?: number[],
): number {
  if (stopCount <= 1) return progress > 0.06 ? 0 : -1;
  if (progress < 0.03) return -1;

  if (thresholds && thresholds.length === stopCount) {
    for (let i = stopCount - 1; i >= 0; i--) {
      const gate = i === 0 ? 0.04 : thresholds[i] * 0.92;
      if (progress >= gate) return i;
    }
    return -1;
  }

  const idx = Math.min(Math.floor(progress * stopCount), stopCount - 1);
  return Math.max(idx, 0);
}

export function visitedStopIndices(activeIdx: number): number[] {
  if (activeIdx < 0) return [];
  return Array.from({ length: activeIdx }, (_, i) => i);
}

export function waypointToPercent(
  wp: { x: number; y: number },
  bounds: ViewBounds,
): { left: string; top: string } {
  return pointToPercent(wp, bounds);
}

export function isKnownProvince(name: string): boolean {
  return lookupProvince(name) !== null;
}
