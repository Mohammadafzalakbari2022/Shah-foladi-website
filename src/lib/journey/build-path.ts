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

export type RoadOrientation = "vertical" | "horizontal";

/** Mobile: stops laid top → bottom */
export function layoutRoadWaypointsVertical(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const topPad = 10;
  const bottomPad = 10;
  const verticalRange = 100 - topPad - bottomPad;

  return sorted.map((stop, index) => {
    const y = count === 1 ? 50 : topPad + (index / (count - 1)) * verticalRange;

    let weaveX = 50;
    if (count > 2) {
      if (index === 0 || index === count - 1) weaveX = 50;
      else weaveX = index % 2 === 1 ? 62 : 38;
    }

    const adminOffset = (Number(stop.map_x) - 50) * 0.35;
    const x = Math.min(72, Math.max(28, weaveX + adminOffset));

    return { x, y, sort_order: stop.sort_order };
  });
}

/** Desktop: stops laid left → right */
export function layoutRoadWaypointsHorizontal(stops: JourneyStopPoint[]): RoadWaypoint[] {
  const sorted = [...stops].sort((a, b) => a.sort_order - b.sort_order);
  const count = sorted.length;
  if (count === 0) return [];

  const leftPad = 10;
  const rightPad = 10;
  const horizontalRange = 100 - leftPad - rightPad;

  return sorted.map((stop, index) => {
    const x = count === 1 ? 50 : leftPad + (index / (count - 1)) * horizontalRange;

    let weaveY = 50;
    if (count > 2) {
      if (index === 0 || index === count - 1) weaveY = 50;
      else weaveY = index % 2 === 1 ? 62 : 38;
    }

    const adminOffset = (Number(stop.map_y) - 50) * 0.35;
    const y = Math.min(72, Math.max(28, weaveY + adminOffset));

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

/** Build a smooth winding road centerline through waypoints */
export function buildJourneyPath(
  waypoints: Array<{ x: number; y: number }>,
  orientation: RoadOrientation = "vertical",
): string {
  if (waypoints.length < 2) return "";

  let d = `M ${waypoints[0].x} ${waypoints[0].y}`;

  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];

    if (orientation === "horizontal") {
      const midX = (a.x + b.x) / 2;
      d += ` C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
    } else {
      const midY = (a.y + b.y) / 2;
      d += ` C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
    }
  }

  return d;
}

export function roadViewBox(orientation: RoadOrientation): string {
  return orientation === "horizontal" ? "0 0 100 60" : "0 0 60 100";
}

export function journeyScrollHeight(stopCount: number, vhPerLeg = SCROLL_VH_PER_LEG): number {
  return Math.max(stopCount - 1, 1) * vhPerLeg;
}

export function activeStopIndex(progress: number, stopCount: number): number {
  if (stopCount <= 1) return 0;
  const idx = Math.round(progress * (stopCount - 1));
  return Math.min(Math.max(idx, 0), stopCount - 1);
}
