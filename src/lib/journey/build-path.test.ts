import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutRoadWaypoints,
  layoutRoadWaypointsVertical,
  SCROLL_VH_PER_LEG,
  segmentPull,
  swingPosition,
} from "./build-path";
import { slugify } from "../admin/notify";

describe("swingPosition", () => {
  it("centers start and end stops", () => {
    expect(swingPosition(0, 10)).toBe(50);
    expect(swingPosition(9, 10)).toBe(50);
  });

  it("swings dramatically for middle stops", () => {
    expect(swingPosition(1, 10)).toBe(80);
    expect(swingPosition(2, 10)).toBe(20);
  });
});

describe("segmentPull", () => {
  it("varies pull strength per segment", () => {
    expect(segmentPull(1)).not.toBe(segmentPull(4));
    expect(Math.abs(segmentPull(3))).toBeGreaterThan(10);
  });
});

describe("layoutRoadWaypointsVertical", () => {
  it("places first stop near top and last near bottom", () => {
    const pts = layoutRoadWaypointsVertical([
      { map_x: 50, map_y: 0, sort_order: 1 },
      { map_x: 50, map_y: 0, sort_order: 2 },
      { map_x: 50, map_y: 0, sort_order: 3 },
      { map_x: 50, map_y: 0, sort_order: 4 },
    ]);
    expect(pts[0].y).toBeLessThan(pts[pts.length - 1].y);
  });

  it("swings wide left and right", () => {
    const pts = layoutRoadWaypointsVertical([
      { map_x: 50, map_y: 0, sort_order: 1 },
      { map_x: 50, map_y: 0, sort_order: 2 },
      { map_x: 50, map_y: 0, sort_order: 3 },
      { map_x: 50, map_y: 0, sort_order: 4 },
    ]);
    expect(pts[1].x).toBeGreaterThan(70);
    expect(pts[2].x).toBeLessThan(30);
  });
});

describe("buildJourneyPath", () => {
  it("builds smooth curved path with varied control points", () => {
    const path = buildJourneyPath(
      [
        { x: 50, y: 8 },
        { x: 80, y: 30 },
        { x: 20, y: 55 },
        { x: 50, y: 92 },
      ],
      "vertical",
    );
    expect(path).toContain("C");
    expect(path).toContain("50 92");
  });
});

describe("journeyScrollHeight", () => {
  it("scales with admin-ordered stop count", () => {
    expect(journeyScrollHeight(10)).toBe(9 * SCROLL_VH_PER_LEG);
  });
});

describe("activeStopIndex", () => {
  it("returns -1 at journey start", () => {
    expect(activeStopIndex(0, 4)).toBe(-1);
  });
});

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("Bamiyan Highlands Escape")).toBe("bamiyan-highlands-escape");
  });
});
