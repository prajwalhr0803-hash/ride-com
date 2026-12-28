import { describe, expect, it } from "vitest";

import { colors, fontSizes, radii, spacing } from "./styles";

describe("design styles", () => {
  it("exports color tokens", () => {
    expect(colors.background).toBe("#0c1114");
    expect(colors.foreground).toBe("#f3f4ec");
    expect(colors.primary).toBe("#d5ea72");
    expect(colors.destructive).toBe("#c43c2e");
  });

  it("exports font size tokens", () => {
    expect(fontSizes.base).toBe(16);
    expect(fontSizes["2xl"]).toBe(24);
    expect(fontSizes["4xl"]).toBe(36);
  });

  it("exports radius tokens", () => {
    expect(radii.full).toBe(9999);
    expect(radii.lg).toBe(8);
  });

  it("exports spacing tokens", () => {
    expect(spacing[4]).toBe(16);
    expect(spacing[8]).toBe(32);
  });
});
