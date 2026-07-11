export const SCROLL_VH_PER_LEG = 140;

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

/** Curve bend amount per segment — varies for natural road feel */
export function segmentBend(index: number): number {
  const bends = [0, 10, 6, 14, 8, 12, 5, 16, 7, 11];
  const sign = index % 2 === 0 ? 1 : -1;
  return sign * bends[index % bends.length];
}

/** Mobile: stops top → bottom, road centered on x=50 */
export function layoutRoadWaypointsVertical(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 8;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const y = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const bend = index === 0 || index === count - 1 ? 0 : segmentBend(index);
    const adminOffset = (Number(stop.map_x) - 50) * 0.15;
    const x = Math.min(62, Math.max(38, 50 + bend + adminOffset));

    return { x, y, sort_order: stop.sort_order };
  });
}

/** Desktop: stops left → right, road centered on y=50 */
export function layoutRoadWaypointsHorizontal(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 8;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const x = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const bend = index === 0 || index === count - 1 ? 0 : segmentBend(index);
    const adminOffset = (Number(stop.map_y) - 50) * 0.15;
    const y = Math.min(62, Math.max(38, 50 + bend + adminOffset));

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

/** Build winding road with variable curvature per segment */
export function buildJourneyPath(
  waypoints: Array<{ x: number; y: number }>,
  orientation: RoadOrientation = "vertical",
): string {
  if (waypoints.length < 2) return "";

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const bend = segmentBend(i) * 0.6;

    if (orientation === "horizontal") {
      const midX = (a.x + b.x) / 2;
      d += ` C ${midX} ${a.y + bend}, ${midX} ${b.y + bend}, ${b.x} ${b.y}`;
    } else {
      const midY = (a.y + b.y) / 2;
      d += ` C ${a.x + bend} ${midY}, ${b.x + bend} ${midY}, ${b.x} ${b.y}`;
    }
  }

  return d;
}

export function roadViewBox(): string {
  return "0 0 100 100";
}

/** Total scroll distance scales with admin-ordered stop count */
export function journeyScrollHeight(stopCount: number, vhPerLeg = SCROLL_VH_PER_LEG): number {
  return Math.max(stopCount - 1, 1) * vhPerLeg;
}

/** Section wrapper height — matches scroll exactly (no dead space after animation) */
export function journeySectionHeight(stopCount: number, vhPerLeg = SCROLL_VH_PER_LEG): number {
  return journeyScrollHeight(stopCount, vhPerLeg);
}

/** Map scroll progress to active stop using equal zones per destination */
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
