import { describe, expect, it } from "vitest";

import { useLiveTracking } from "./useLiveTracking";

describe("useLiveTracking", () => {
  it("exports a function", () => {
    expect(typeof useLiveTracking).toBe("function");
  });
});
