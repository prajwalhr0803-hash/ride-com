import { describe, expect, it } from "vitest";

import { laneArrowsForTurn } from "./navHelpers";
import type { TurnDirection } from "./types";

describe("navHelpers", () => {
  it("returns straight lanes for straight maneuver", () => {
    expect(laneArrowsForTurn("straight")).toEqual(["straight", "straight"]);
  });

  it("returns left+straight lanes for left turn", () => {
    expect(laneArrowsForTurn("left")).toEqual(["left", "straight"]);
  });

  it("returns straight+right lanes for right turn", () => {
    expect(laneArrowsForTurn("right")).toEqual(["straight", "right"]);
  });

  it("returns merge lane for merge maneuver", () => {
    expect(laneArrowsForTurn("merge")).toEqual(["merge"]);
  });

  it("returns roundabout lane for roundabout maneuver", () => {
    expect(laneArrowsForTurn("roundabout")).toEqual(["straight"]);
  });

  it("returns straight for depart and arrive", () => {
    expect(laneArrowsForTurn("depart")).toEqual(["straight"]);
    expect(laneArrowsForTurn("arrive")).toEqual(["straight"]);
  });

  it("covers all TurnDirection values", () => {
    const types: TurnDirection[] = [
      "depart", "straight", "slight_left", "left", "sharp_left",
      "uturn_left", "uturn_right", "sharp_right", "right", "slight_right",
      "merge", "fork_left", "fork_right", "exit_ramp", "roundabout", "arrive",
    ];
    types.forEach((t) => {
      const lanes = laneArrowsForTurn(t);
      expect(lanes.length).toBeGreaterThan(0);
      expect(lanes.every((l) => ["straight", "left", "right", "slight_left", "slight_right", "merge"].includes(l))).toBe(true);
    });
  });
});
