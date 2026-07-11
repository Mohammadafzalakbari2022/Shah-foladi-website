export const SCROLL_VH_PER_LEG = 165;

export type JourneyStopPoint = {
  map_x: number;
  map_y: number;
  sort_order: number;
};

export type RoadWaypoint = {
  x: number;
  y: number;
  sort_order: number;
};

export type RoadOrientation = "vertical" | "horizontal";

/** Gentle sine-wave offset — smooth left/right drift without flipping at each stop */
export function smoothLateralOffset(index: number, count: number, adminNudge: number): number {
  if (count <= 1) return 50;
  const t = index / Math.max(count - 1, 1);
  const amplitude = 13;
  const wave = Math.sin(t * Math.PI * 1.15);
  const edgeFade = index === 0 || index === count - 1 ? 0.35 : 1;
  return 50 + wave * amplitude * edgeFade + adminNudge;
}

/** Mobile: stops top → bottom with smooth horizontal drift */
export function layoutRoadWaypointsVertical(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 6;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const y = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const adminOffset = (Number(stop.map_x) - 50) * 0.1;
    const x = Math.min(68, Math.max(32, smoothLateralOffset(index, count, adminOffset)));

    return { x, y, sort_order: stop.sort_order };
  });
}

/** Desktop: stops left → right with smooth vertical drift */
export function layoutRoadWaypointsHorizontal(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 6;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const x = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const adminOffset = (Number(stop.map_y) - 50) * 0.1;
    const y = Math.min(68, Math.max(32, smoothLateralOffset(index, count, adminOffset)));

    return { x, y, sort_order: stop.sort_order };
  });
}

export function layoutRoadWaypoints(
  stops: JourneyStopPoint[],
  orientation: RoadOrientation = "vertical",
): RoadWaypoint[] {
  return orientation === "horizontal"
    ? layoutRoadWaypointsHorizontal(stops)
    : layoutRoadWaypointsVertical(stops);
}

/**
 * Catmull-Rom spline → cubic Bézier.
 * Tangents stay continuous at every waypoint so the road never "flips" at a stop.
 */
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

export function roadViewBox(): string {
  return "0 0 100 100";
}

export function journeyScrollHeight(stopCount: number, vhPerLeg = SCROLL_VH_PER_LEG): number {
  return Math.max(stopCount - 1, 1) * vhPerLeg;
}

export function activeStopIndex(progress: number, stopCount: number): number {
  if (stopCount <= 1) return progress > 0.06 ? 0 : -1;
  if (progress < 0.03) return -1;
  const idx = Math.min(Math.floor(progress * stopCount), stopCount - 1);
  return Math.max(idx, 0);
}

export function visitedStopIndices(activeIdx: number): number[] {
  if (activeIdx < 0) return [];
  return Array.from({ length: activeIdx }, (_, i) => i);
}

export function waypointToPercent(wp: { x: number; y: number }): { left: string; top: string } {
  return { left: `${wp.x}%`, top: `${wp.y}%` };
}
