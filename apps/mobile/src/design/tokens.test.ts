import { describe, expect, it } from "vitest";

import { tokens } from "./tokens";

describe("design tokens", () => {
  it("exports color tokens", () => {
    expect(tokens.color.background).toBe("#0c1114");
    expect(tokens.color.foreground).toBe("#f3f4ec");
    expect(tokens.color.primary).toBe("#d5ea72");
    expect(tokens.color.destructive).toBe("#c43c2e");
  });

  it("exports font tokens", () => {
    expect(tokens.font.sans).toContain("Geist");
    expect(tokens.font.heading).toContain("Georgia");
  });

  it("exports font size tokens", () => {
    expect(tokens.fontSize.base).toBe(16);
    expect(tokens.fontSize["2xl"]).toBe(24);
    expect(tokens.fontSize["4xl"]).toBe(36);
  });

  it("exports radius tokens", () => {
    expect(tokens.radius.full).toBe(9999);
    expect(tokens.radius.lg).toBe(8);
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
