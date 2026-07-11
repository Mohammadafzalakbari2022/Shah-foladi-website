import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  SCROLL_VH_PER_LEG,
} from "./build-path";
import { slugify } from "../admin/notify";

describe("buildJourneyPath", () => {
  it("returns empty string for fewer than 2 stops", () => {
    expect(buildJourneyPath([{ map_x: 50, map_y: 50, sort_order: 1 }])).toBe("");
  });

  it("builds curved path through ordered stops", () => {
    const path = buildJourneyPath([
      { map_x: 70, map_y: 70, sort_order: 1 },
      { map_x: 50, map_y: 40, sort_order: 2 },
      { map_x: 30, map_y: 30, sort_order: 3 },
    ]);
    expect(path).toMatch(/^M 70 70/);
    expect(path).toContain("Q");
    expect(path).toContain("30 30");
  });
});

describe("journeyScrollHeight", () => {
  it("scales with stop count", () => {
    expect(journeyScrollHeight(2)).toBe(SCROLL_VH_PER_LEG);
    expect(journeyScrollHeight(5)).toBe(4 * SCROLL_VH_PER_LEG);
  });
});

describe("activeStopIndex", () => {
  it("returns first stop at progress 0", () => {
    expect(activeStopIndex(0, 4)).toBe(0);
  });

  it("returns last stop at progress 1", () => {
    expect(activeStopIndex(1, 4)).toBe(3);
  });
});

describe("slugify", () => {
  it("creates url-safe slugs", () => {
    expect(slugify("Bamiyan Highlands Escape")).toBe("bamiyan-highlands-escape");
  });
});
