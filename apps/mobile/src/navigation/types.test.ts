import { describe, expect, it } from "vitest";

import type {
  NavigationState,
  Route,
  RouteGeometry,
  TurnInstruction,
} from "./types";

/** Compile-time test: verifies the navigation types are well-formed. */
describe("navigation types", () => {
  it("defines a valid TurnInstruction", () => {
    const instruction: TurnInstruction = {
      type: "left",
      instruction: "Turn left onto Main St",
      distanceMeters: 500,
      durationSeconds: 30,
      streetName: "Main St",
    };
    expect(instruction.type).toBe("left");
    expect(instruction.distanceMeters).toBe(500);
  });

  it("defines a valid RouteGeometry", () => {
    const geometry: RouteGeometry = {
      type: "LineString",
      coordinates: [[77.5946, 12.9716], [77.5947, 12.9717]],
    };
    expect(geometry.type).toBe("LineString");
    expect(geometry.coordinates).toHaveLength(2);
  });

  it("defines a valid Route with legs", () => {
    const route: Route = {
      id: "route-1",
      geometry: { type: "LineString", coordinates: [[77.5946, 12.9716]] },
      distanceMeters: 5000,
      durationSeconds: 300,
      legs: [
        {
          distanceMeters: 5000,
          durationSeconds: 300,
          steps: [],
        },
      ],
    };
    expect(route.id).toBe("route-1");
    expect(route.legs).toHaveLength(1);
  });

  it("defines a valid NavigationState", () => {
    const state: NavigationState = {
      status: "navigating",
      currentLegIndex: 0,
      currentStepIndex: 0,
      distanceToNextTurnMeters: 500,
      distanceRemainingMeters: 4500,
      durationRemainingSeconds: 270,
    };
    expect(state.status).toBe("navigating");
    expect(state.distanceRemainingMeters).toBe(4500);
  });
});
