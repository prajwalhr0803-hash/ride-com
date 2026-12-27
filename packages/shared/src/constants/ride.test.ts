import { describe, expect, it } from "vitest";
import {
  SEPARATION_ALERT_M,
  SEPARATION_CLEAR_M,
  SEPARATION_HOLD_S,
  STALE_POSITION_S,
} from "./ride";

// Spec lock: these values come straight from the architecture doc. If the
// spec changes, change the doc first, then these numbers.
describe("ride constants", () => {
  it("matches the separation alert spec", () => {
    expect(SEPARATION_ALERT_M).toBe(2000);
    expect(SEPARATION_CLEAR_M).toBe(1500);
    expect(SEPARATION_HOLD_S).toBe(20);
  });

  it("marks positions stale after 30 s", () => {
    expect(STALE_POSITION_S).toBe(30);
  });
});
