import { describe, expect, it } from "vitest";

describe("vitest setup", () => {
  it("defines __DEV__ global for React Native / Expo", () => {
    expect(typeof globalThis.__DEV__).toBe("boolean");
  });
});
