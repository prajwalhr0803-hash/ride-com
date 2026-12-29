import { describe, expect, it } from "vitest";

import { colors, fontSizes, radii, spacing } from "./styles";

describe("design styles", () => {
  it("exports GM3 color tokens", () => {
    expect(colors.background).toBe("#ffffff");
    expect(colors.foreground).toBe("#1f1f1f");
    expect(colors.primary).toBe("#0b57d0");
    expect(colors.destructive).toBe("#b3261e");
    expect(colors.navTurn).toBe("#00654f");
  });

  it("exports font size tokens", () => {
    expect(fontSizes.base).toBe(16);
    expect(fontSizes["2xl"]).toBe(24);
    expect(fontSizes["4xl"]).toBe(36);
  });

  it("exports Material 3 radius tokens", () => {
    expect(radii.full).toBe(9999);
    expect(radii.lg).toBe(20);
  });

  it("exports spacing tokens", () => {
    expect(spacing[4]).toBe(16);
    expect(spacing[8]).toBe(32);
  });
});
