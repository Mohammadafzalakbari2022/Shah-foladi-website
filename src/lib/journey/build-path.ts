export const SCROLL_VH_PER_LEG = 100;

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

/** Lay stops top-to-bottom along a winding road (road-map style, not geographic) */
export function layoutRoadWaypoints(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const topPad = 10;
  const bottomPad = 10;
  const verticalRange = 100 - topPad - bottomPad;

  return sorted.map((stop, index) => {
    const y = count === 1 ? 50 : topPad + (index / (count - 1)) * verticalRange;

    // Gentle left/right weave so the road feels like a route map
    let weaveX = 50;
    if (count > 2) {
      if (index === 0) weaveX = 50;
      else if (index === count - 1) weaveX = 50;
      else weaveX = index % 2 === 1 ? 62 : 38;
    }

    // map_x lets admin nudge a stop left/right on the road
    const adminOffset = (Number(stop.map_x) - 50) * 0.35;
    const x = Math.min(72, Math.max(28, weaveX + adminOffset));

    return { x, y, sort_order: stop.sort_order };
  });
}

/** Build a smooth winding road centerline through waypoints (top → bottom) */
export function buildJourneyPath(waypoints: Array<{ x: number; y: number }>): string {
  if (waypoints.length < 2) return "";

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const midY = (a.y + b.y) / 2;
    d += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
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
