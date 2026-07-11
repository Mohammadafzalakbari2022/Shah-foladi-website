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

/** Dramatic alternating offsets — wide left/right (or up/down on desktop) */
const SWING_POSITIONS = [50, 80, 20, 74, 26, 78, 22, 72, 28, 50];

/** Per-segment curve pull — varied strength for uneven, smooth S-curves */
const SEGMENT_PULLS = [0, 26, -20, 32, -14, 28, -24, 34, -16, 30];

export function swingPosition(index: number, count: number): number {
  if (index === 0 || index === count - 1) return 50;
  return SWING_POSITIONS[index % SWING_POSITIONS.length];
}

export function segmentPull(index: number): number {
  return SEGMENT_PULLS[index % SEGMENT_PULLS.length];
}

/** @deprecated use segmentPull */
export function segmentBend(index: number): number {
  return segmentPull(index);
}

/** Mobile: stops top → bottom, road swings wide left/right */
export function layoutRoadWaypointsVertical(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 6;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const y = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const adminOffset = (Number(stop.map_x) - 50) * 0.12;
    const x = Math.min(86, Math.max(14, swingPosition(index, count) + adminOffset));

    return { x, y, sort_order: stop.sort_order };
  });
}

/** Desktop: stops left → right, road swings wide up/down */
export function layoutRoadWaypointsHorizontal(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const pad = 6;
  const range = 100 - pad * 2;

  return sorted.map((stop, index) => {
    const x = count === 1 ? 50 : pad + (index / (count - 1)) * range;
    const adminOffset = (Number(stop.map_y) - 50) * 0.12;
    const y = Math.min(86, Math.max(14, swingPosition(index, count) + adminOffset));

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

/** Smooth dramatic S-curves — control points stretched for longer bends */
export function buildJourneyPath(
  waypoints: Array<{ x: number; y: number }>,
  orientation: RoadOrientation = "vertical",
): string {
  if (waypoints.length < 2) return "";

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const pull = segmentPull(i);

    if (orientation === "horizontal") {
      const dx = b.x - a.x;
      d += ` C ${a.x + dx * 0.38} ${a.y + pull}, ${b.x - dx * 0.38} ${b.y - pull * 0.65}, ${b.x} ${b.y}`;
    } else {
      const dy = b.y - a.y;
      d += ` C ${a.x + pull} ${a.y + dy * 0.38}, ${b.x - pull * 0.65} ${b.y - dy * 0.38}, ${b.x} ${b.y}`;
    }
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
