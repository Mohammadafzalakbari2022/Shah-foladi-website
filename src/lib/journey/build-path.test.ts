import { describe, expect, it } from "vitest";
import {
  activeStopIndex,
  buildJourneyPath,
  journeyScrollHeight,
  layoutGeographicWaypoints,
  stopProgressThresholds,
} from "./build-path";
import { latLngToMapCoords, lookupProvince, provinceMapPosition } from "./province-geo";

const SAMPLE_STOPS = [
  { province_name: "Kabul", map_x: 50, map_y: 50, sort_order: 1 },
  { province_name: "Bamiyan", map_x: 50, map_y: 50, sort_order: 2 },
  { province_name: "Herat", map_x: 50, map_y: 50, sort_order: 3 },
];

describe("provinceMapPosition", () => {
  it("places Kabul east and Bamiyan west-north on stylized map", () => {
    const kabul = provinceMapPosition("Kabul");
    const bamiyan = provinceMapPosition("Bamiyan");
    expect(bamiyan.x).toBeLessThan(kabul.x);
    expect(bamiyan.y).toBeLessThan(kabul.y);
  });

  it("places Kandahar south of Kabul", () => {
    const kabul = provinceMapPosition("Kabul");
    const kandahar = provinceMapPosition("Kandahar");
    expect(kandahar.y).toBeGreaterThan(kabul.y);
  });
});

describe("layoutGeographicWaypoints", () => {
  it("follows admin sort order along geographic positions", () => {
    const { waypoints } = layoutGeographicWaypoints(SAMPLE_STOPS);
    expect(waypoints[0].province_name).toBe("Kabul");
    expect(waypoints[1].province_name).toBe("Bamiyan");
    expect(waypoints[2].province_name).toBe("Herat");
  });
});

describe("journeyScrollHeight", () => {
  it("allocates more scroll for longer geographic legs", () => {
    const { waypoints } = layoutGeographicWaypoints([
      { province_name: "Kabul", map_x: 50, map_y: 50, sort_order: 1 },
      { province_name: "Bamiyan", map_x: 50, map_y: 50, sort_order: 2 },
    ]);
    const short = journeyScrollHeight(waypoints);

    const { waypoints: longWps } = layoutGeographicWaypoints([
      { province_name: "Kabul", map_x: 50, map_y: 50, sort_order: 1 },
      { province_name: "Herat", map_x: 50, map_y: 50, sort_order: 2 },
    ]);
    const long = journeyScrollHeight(longWps);

    expect(long).toBeGreaterThan(short);
  });
});

describe("buildJourneyPath", () => {
  it("creates smooth geographic path", () => {
    const { waypoints } = layoutGeographicWaypoints(SAMPLE_STOPS);
    const path = buildJourneyPath(waypoints);
    expect(path).toContain("M");
    expect(path).toContain("C");
  });
});

describe("activeStopIndex with thresholds", () => {
  it("returns -1 before journey starts", () => {
    const { waypoints } = layoutGeographicWaypoints(SAMPLE_STOPS);
    const t = stopProgressThresholds(waypoints);
    expect(activeStopIndex(0, 3, t)).toBe(-1);
  });
});

describe("lookupProvince", () => {
  it("resolves Mazar-i-Sharif", () => {
    expect(lookupProvince("Mazar-i-Sharif")?.slug).toBe("mazar-i-sharif");
  });
});

describe("latLngToMapCoords", () => {
  it("maps Kabul within Afghanistan map bounds", () => {
    const c = latLngToMapCoords(34.5553, 69.2075);
    expect(c.x).toBeGreaterThan(80);
    expect(c.x).toBeLessThan(110);
    expect(c.y).toBeGreaterThan(35);
    expect(c.y).toBeLessThan(55);
  });
});
