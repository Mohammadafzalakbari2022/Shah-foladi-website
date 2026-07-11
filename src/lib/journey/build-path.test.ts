import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutRoadWaypoints,
  layoutRoadWaypointsHorizontal,
  layoutRoadWaypointsVertical,
  SCROLL_VH_PER_LEG,
} from "./build-path";
import { slugify } from "../admin/notify";

describe("layoutRoadWaypointsVertical", () => {
  it("places first stop near top and last near bottom", () => {
    const pts = layoutRoadWaypointsVertical([
      { map_x: 50, map_y: 0, sort_order: 1 },
      { map_x: 50, map_y: 0, sort_order: 2 },
      { map_x: 50, map_y: 0, sort_order: 3 },
      { map_x: 50, map_y: 0, sort_order: 4 },
    ]);
    expect(pts[0].y).toBeLessThan(pts[pts.length - 1].y);
    expect(pts[0].y).toBeGreaterThanOrEqual(10);
    expect(pts[pts.length - 1].y).toBeLessThanOrEqual(90);
  });

  it("weaves stops left and right along the road", () => {
    const pts = layoutRoadWaypointsVertical([
      { map_x: 50, map_y: 0, sort_order: 1 },
      { map_x: 50, map_y: 0, sort_order: 2 },
      { map_x: 50, map_y: 0, sort_order: 3 },
    ]);
    expect(pts[1].x).not.toBe(pts[0].x);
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
    expect(pts[0].x).toBeGreaterThanOrEqual(10);
    expect(pts[pts.length - 1].x).toBeLessThanOrEqual(90);
  });

  it("weaves stops up and down along the road", () => {
    const pts = layoutRoadWaypointsHorizontal([
      { map_x: 50, map_y: 50, sort_order: 1 },
      { map_x: 50, map_y: 50, sort_order: 2 },
      { map_x: 50, map_y: 50, sort_order: 3 },
    ]);
    expect(pts[1].y).not.toBe(pts[0].y);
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

  it("uses horizontal layout when requested", () => {
    const pts = layoutRoadWaypoints(
      [
        { map_x: 50, map_y: 50, sort_order: 1 },
        { map_x: 50, map_y: 50, sort_order: 2 },
      ],
      "horizontal",
    );
    expect(pts[0].x).toBeLessThan(pts[1].x);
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
        { x: 62, y: 40 },
        { x: 38, y: 70 },
        { x: 50, y: 90 },
      ],
      "vertical",
    );
    expect(path).toMatch(/^M 50 10/);
    expect(path).toContain("C");
    expect(path).toContain("50 90");
  });

  it("builds curved horizontal road", () => {
    const path = buildJourneyPath(
      [
        { x: 10, y: 50 },
        { x: 40, y: 62 },
        { x: 70, y: 38 },
        { x: 90, y: 50 },
      ],
      "horizontal",
    );
    expect(path).toMatch(/^M 10 50/);
    expect(path).toContain("C");
    expect(path).toContain("90 50");
  });
});

describe("journeyScrollHeight", () => {
  it("scales with stop count", () => {
    expect(journeyScrollHeight(2)).toBe(SCROLL_VH_PER_LEG);
    expect(journeyScrollHeight(5)).toBe(4 * SCROLL_VH_PER_LEG);
  });
});

describe("activeStopIndex", () => {
  it("returns -1 at journey start before any stop", () => {
    expect(activeStopIndex(0, 4)).toBe(-1);
    expect(activeStopIndex(0.02, 4)).toBe(-1);
  });

  it("reveals stops as scroll progresses", () => {
    expect(activeStopIndex(0.1, 4)).toBe(0);
    expect(activeStopIndex(0.9, 4)).toBe(3);
  });
});

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("Bamiyan Highlands Escape")).toBe("bamiyan-highlands-escape");
  });
});
