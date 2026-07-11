import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutRoadWaypointsVertical,
  SCROLL_VH_PER_LEG,
  smoothLateralOffset,
} from "./build-path";
import { slugify } from "../admin/notify";

describe("smoothLateralOffset", () => {
  it("keeps start and end near center", () => {
    expect(smoothLateralOffset(0, 10, 0)).toBeCloseTo(50, 0);
    expect(smoothLateralOffset(9, 10, 0)).toBeCloseTo(50, 0);
  });

  it("drifts smoothly without hard alternation", () => {
    const a = smoothLateralOffset(2, 10, 0);
    const b = smoothLateralOffset(3, 10, 0);
    expect(Math.abs(a - b)).toBeLessThan(12);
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
    expect(pts[1].x).toBeGreaterThan(40);
    expect(pts[1].x).toBeLessThan(65);
  });

  it("does not flip hard between consecutive stops", () => {
    const pts = layoutRoadWaypointsVertical(
      Array.from({ length: 6 }, (_, i) => ({ map_x: 50, map_y: 0, sort_order: i + 1 })),
    );
    for (let i = 1; i < pts.length; i++) {
      expect(Math.abs(pts[i].x - pts[i - 1].x)).toBeLessThan(20);
    }
  });
});

describe("buildJourneyPath", () => {
  it("builds continuous catmull-rom bezier path", () => {
    const path = buildJourneyPath([
      { x: 50, y: 8 },
      { x: 58, y: 30 },
      { x: 44, y: 55 },
      { x: 52, y: 80 },
      { x: 50, y: 92 },
    ]);
    expect(path).toMatch(/^M /);
    expect(path).toContain("C");
    expect(path).toContain("50 92");
  });
});

describe("journeyScrollHeight", () => {
  it("uses longer scroll per leg", () => {
    expect(SCROLL_VH_PER_LEG).toBe(165);
    expect(journeyScrollHeight(10)).toBe(9 * 165);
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
