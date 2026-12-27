import { describe, expect, it } from "vitest";

import { corridorBounds } from "./offlineCorridor";

describe("corridorBounds", () => {
  it("pads a single point into a box around it", () => {
    const bounds = corridorBounds([{ lat: 12.9716, lng: 77.5946 }], 1113.2);
    // 1113.2 m ≈ 0.01° latitude; longitude degrees shrink by cos(lat).
    expect(bounds.ne[1] - 12.9716).toBeCloseTo(0.01, 5);
    expect(12.9716 - bounds.sw[1]).toBeCloseTo(0.01, 5);
    expect(bounds.ne[0]).toBeGreaterThan(77.5946);
    expect(bounds.sw[0]).toBeLessThan(77.5946);
    expect(bounds.ne[0] - 77.5946).toBeGreaterThan(0.01);
  });

  it("covers every route point plus padding", () => {
    const bounds = corridorBounds(
      [
        { lat: 10, lng: 70 },
        { lat: 12, lng: 74 },
      ],
      1000,
    );
    expect(bounds.sw[1]).toBeLessThan(10);
    expect(bounds.ne[1]).toBeGreaterThan(12);
    expect(bounds.sw[0]).toBeLessThan(70);
    expect(bounds.ne[0]).toBeGreaterThan(74);
  });

  it("rejects an empty route", () => {
    expect(() => corridorBounds([])).toThrow("at least one point");
  });
});
