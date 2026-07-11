import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  journeySectionHeight,
  layoutRoadWaypoints,
  layoutRoadWaypointsHorizontal,
  layoutRoadWaypointsVertical,
  SCROLL_VH_PER_LEG,
  segmentBend,
} from "./build-path";
import { slugify } from "../admin/notify";

describe("segmentBend", () => {
  it("alternates bend direction", () => {
    expect(segmentBend(1)).toBeLessThan(0);
    expect(segmentBend(2)).toBeGreaterThan(0);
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
    expect(pts[0].x).toBeGreaterThanOrEqual(38);
    expect(pts[0].x).toBeLessThanOrEqual(62);
  });
});

describe("layoutRoadWaypointsHorizontal", () => {
  it("places first stop near left and last near right", () => {
    const pts = layoutRoadWaypointsHorizontal([
      { map_x: 50, map_y: 50, sort_order: 1 },
      { map_x: 50, map_y: 50, sort_order: 2 },
      { map_x: 50, map_y: 50, sort_order: 3 },
      { map_x: 50, map_y: 50, sort_order: 4 },
    ]);
    expect(pts[0].x).toBeLessThan(pts[pts.length - 1].x);
    expect(pts[0].y).toBeGreaterThanOrEqual(38);
    expect(pts[0].y).toBeLessThanOrEqual(62);
  });
});

describe("layoutRoadWaypoints", () => {
  it("uses vertical layout by default", () => {
    const pts = layoutRoadWaypoints([
      { map_x: 50, map_y: 0, sort_order: 1 },
      { map_x: 50, map_y: 0, sort_order: 2 },
    ]);
    expect(pts[0].y).toBeLessThan(pts[1].y);
  });
});

describe("buildJourneyPath", () => {
  it("returns empty string for fewer than 2 stops", () => {
    expect(buildJourneyPath([{ x: 50, y: 50 }])).toBe("");
  });

  it("builds curved vertical road", () => {
    const path = buildJourneyPath(
      [
        { x: 50, y: 10 },
        { x: 55, y: 40 },
        { x: 45, y: 70 },
        { x: 50, y: 90 },
      ],
      "vertical",
    );
    expect(path).toMatch(/^M 50 10/);
    expect(path).toContain("C");
  });
});

describe("journeyScrollHeight", () => {
  it("scales with admin-ordered stop count", () => {
    expect(journeyScrollHeight(4)).toBe(3 * SCROLL_VH_PER_LEG);
    expect(journeyScrollHeight(10)).toBe(9 * SCROLL_VH_PER_LEG);
  });
});

describe("journeySectionHeight", () => {
  it("matches scroll height without extra dead space", () => {
    expect(journeySectionHeight(4)).toBe(journeyScrollHeight(4));
  });
});

describe("activeStopIndex", () => {
  it("returns -1 at journey start", () => {
    expect(activeStopIndex(0, 4)).toBe(-1);
  });

  it("reveals stops across scroll zones", () => {
    expect(activeStopIndex(0.15, 10)).toBe(1);
    expect(activeStopIndex(0.95, 10)).toBe(9);
  });
});

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("Bamiyan Highlands Escape")).toBe("bamiyan-highlands-escape");
  });
});
