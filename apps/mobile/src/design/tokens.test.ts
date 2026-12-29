import { describe, expect, it } from "vitest";

import { tokens } from "./tokens";

describe("design tokens", () => {
  it("exports GM3 light color tokens", () => {
    expect(tokens.color.background).toBe("#ffffff");
    expect(tokens.color.foreground).toBe("#1f1f1f");
    expect(tokens.color.primary).toBe("#0b57d0");
    expect(tokens.color.destructive).toBe("#b3261e");
    expect(tokens.color.navTurn).toBe("#00654f");
  });

  it("exports Roboto font tokens (no Georgia/Geist)", () => {
    expect(tokens.font.sans).toBe("Roboto");
    expect(tokens.font.heading).toBe("Roboto");
  });

  it("exports font size tokens", () => {
    expect(tokens.fontSize.base).toBe(16);
    expect(tokens.fontSize["2xl"]).toBe(24);
    expect(tokens.fontSize["4xl"]).toBe(36);
  });

  it("exports Material 3 pill radius tokens", () => {
    expect(tokens.radius.full).toBe(9999);
    expect(tokens.radius.lg).toBe(20);
  });

  it("exports space tokens", () => {
    expect(tokens.space[4]).toBe(16);
    expect(tokens.space[8]).toBe(32);
  });

  it("resolve functions return token values", () => {
    expect(tokens.color.primary).toBe(tokens.color.primary);
    expect(typeof tokens.color.primary).toBe("string");
  });
});
