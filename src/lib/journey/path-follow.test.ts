import { describe, expect, it } from "vitest";
import { rotationFromMovement, shortestRotation } from "./path-follow";

describe("shortestRotation", () => {
  it("avoids 180° flip when target is near opposite side", () => {
    expect(shortestRotation(170, -170)).toBe(190);
    expect(shortestRotation(-170, 170)).toBe(-190);
  });

  it("takes the short path across 0°", () => {
    expect(shortestRotation(10, 350)).toBe(-10);
    expect(shortestRotation(350, 10)).toBe(370);
  });

  it("returns target when already aligned", () => {
    expect(shortestRotation(45, 45)).toBe(45);
  });
});

describe("rotationFromMovement", () => {
  it("keeps previous rotation when movement is negligible", () => {
    expect(rotationFromMovement(30, 0, 0)).toBe(30);
  });

  it("follows eastward movement without flipping", () => {
    expect(rotationFromMovement(170, 1, 0)).toBe(0);
  });
});
