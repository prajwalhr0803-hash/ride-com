import { describe, expect, it } from "vitest";
import { ageSeconds, isStale } from "./age";

describe("ageSeconds", () => {
  it("computes whole seconds", () => {
    expect(ageSeconds(3_000, 10_000)).toBe(7);
  });

  it("never goes negative for future timestamps", () => {
    expect(ageSeconds(5_000, 1_000)).toBe(0);
  });
});

describe("isStale", () => {
  it("is false inside the 30 s window", () => {
    expect(isStale(90_000, 119_000)).toBe(false);
  });

  it("is true past the 30 s window", () => {
    expect(isStale(90_000, 121_000)).toBe(true);
  });

  it("is false at exactly the boundary", () => {
    expect(isStale(90_000, 120_000)).toBe(false);
  });
});
