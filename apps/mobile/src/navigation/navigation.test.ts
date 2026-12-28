import { describe, expect, it, vi } from "vitest";

import type { LocationPoint } from "@ride-com/shared/interfaces";

import type {
  NavigationState,
  Route,
  TurnInstruction,
} from "./types";
import { NavigationService, NativeNavigationModule } from "./navigation";

function makeLocation(overrides: Partial<LocationPoint> = {}): LocationPoint {
  return {
    rideId: "ride-1",
    userId: "user-1",
    recordedAt: 1000,
    seq: 1,
    lat: 12.9716,
    lng: 77.5946,
    speedMs: 10,
    headingDeg: 90,
    accuracyM: 5,
    batteryPct: 80,
    ...overrides,
  };
}

function makeRoute(overrides: Partial<Route> = {}): Route {
  return {
    id: "route-1",
    geometry: { type: "LineString", coordinates: [[77.5946, 12.9716]] },
    distanceMeters: 5000,
    durationSeconds: 300,
    legs: [
      {
        distanceMeters: 5000,
        durationSeconds: 300,
        steps: [
          {
            type: "left",
            instruction: "Turn left onto Main St",
            distanceMeters: 500,
            durationSeconds: 30,
            streetName: "Main St",
          },
          {
            type: "right",
            instruction: "Turn right onto Oak Ave",
            distanceMeters: 1000,
            durationSeconds: 60,
            streetName: "Oak Ave",
          },
        ],
      },
    ],
    ...overrides,
  };
}

function makeNativeModule(): {
  startNavigation: ReturnType<typeof vi.fn>;
  stopNavigation: ReturnType<typeof vi.fn>;
  updateLocation: ReturnType<typeof vi.fn>;
  subscribeToTurnInstructions: ReturnType<typeof vi.fn>;
  subscribeToRouteProgress: ReturnType<typeof vi.fn>;
  unsubscribeTurnInstructions: ReturnType<typeof vi.fn>;
  unsubscribeRouteProgress: ReturnType<typeof vi.fn>;
  simulateTurnInstruction: (instruction: TurnInstruction) => void;
  simulateRouteProgress: (state: NavigationState) => void;
} {
  const startNavigation = vi.fn().mockResolvedValue(undefined);
  const stopNavigation = vi.fn().mockResolvedValue(undefined);
  const updateLocation = vi.fn().mockResolvedValue(undefined);
  let turnCallback: ((instruction: TurnInstruction) => void) | undefined;
  let progressCallback: ((state: NavigationState) => void) | undefined;
  const subscribeToTurnInstructions = vi.fn((cb: (instruction: TurnInstruction) => void) => {
    turnCallback = cb;
  });
  const subscribeToRouteProgress = vi.fn((cb: (state: NavigationState) => void) => {
    progressCallback = cb;
  });
  const unsubscribeTurnInstructions = vi.fn();
  const unsubscribeRouteProgress = vi.fn();

  return {
    startNavigation,
    stopNavigation,
    updateLocation,
    subscribeToTurnInstructions,
    subscribeToRouteProgress,
    unsubscribeTurnInstructions,
    unsubscribeRouteProgress,
    simulateTurnInstruction: (instruction: TurnInstruction) => {
      turnCallback?.(instruction);
    },
    simulateRouteProgress: (state: NavigationState) => {
      progressCallback?.(state);
    },
  };
}

describe("NavigationService", () => {
  it("starts navigation and updates state", async () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    const route = makeRoute();
    await service.startNavigation(route);

    expect(service.isNavigating()).toBe(true);
    expect(service.getRoute()).toBe(route);
    const state = service.getState();
    expect(state.status).toBe("navigating");
    expect(state.distanceRemainingMeters).toBe(5000);
    expect(native.startNavigation).toHaveBeenCalledWith(JSON.stringify(route));
  });

  it("stops navigation and resets state", async () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    await service.startNavigation(makeRoute());
    await service.stopNavigation();

    expect(service.isNavigating()).toBe(false);
    expect(service.getRoute()).toBeNull();
    const state = service.getState();
    expect(state.status).toBe("idle");
    expect(state.distanceRemainingMeters).toBe(0);
    expect(native.stopNavigation).toHaveBeenCalled();
  });

  it("updateLocation does nothing when not navigating", async () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    await service.updateLocation(makeLocation());

    expect(native.updateLocation).not.toHaveBeenCalled();
    expect(service.getState().currentLocation).toBeUndefined();
  });

  it("updateLocation passes through to native module when navigating", async () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    await service.startNavigation(makeRoute());
    const location = makeLocation({ recordedAt: 2000, seq: 2 });
    await service.updateLocation(location);

    expect(native.updateLocation).toHaveBeenCalledWith(
      12.9716,
      77.5946,
      2000,
      10,
      90,
      5,
    );
    expect(service.getState().currentLocation).toBe(location);
  });

  it("onTurnInstruction receives instructions from native module", () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    const callback = vi.fn();
    const unsubscribe = service.onTurnInstruction(callback);

    const instruction: TurnInstruction = {
      type: "left",
      instruction: "Turn left onto Main St",
      distanceMeters: 500,
      durationSeconds: 30,
      streetName: "Main St",
    };
    native.simulateTurnInstruction(instruction);

    expect(callback).toHaveBeenCalledWith(instruction);
    unsubscribe();
    native.simulateTurnInstruction(instruction);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(native.unsubscribeTurnInstructions).toHaveBeenCalled();
  });

  it("onRouteProgress receives progress updates from native module", () => {
    const native = makeNativeModule();
    const service = new NavigationService(native as unknown as NativeNavigationModule);

    const callback = vi.fn();
    const unsubscribe = service.onRouteProgress(callback);

    const state: NavigationState = {
      status: "navigating",
      currentLegIndex: 0,
      currentStepIndex: 0,
      distanceToNextTurnMeters: 500,
      distanceRemainingMeters: 4500,
      durationRemainingSeconds: 270,
    };
    native.simulateRouteProgress(state);

    expect(callback).toHaveBeenCalledWith(state);
    unsubscribe();
    native.simulateRouteProgress(state);
    expect(callback).toHaveBeenCalledTimes(1);
    expect(native.unsubscribeRouteProgress).toHaveBeenCalled();
  });

  it("advanceToNextInstruction moves through route steps", async () => {
    const service = new NavigationService();
    await service.startNavigation(makeRoute());

    service.advanceToNextInstruction();
    expect(service.getState().nextTurn?.instruction).toBe("Turn left onto Main St");

    service.advanceToNextInstruction();
    expect(service.getState().nextTurn?.instruction).toBe("Turn right onto Oak Ave");

    service.advanceToNextInstruction();
    expect(service.getState().status).toBe("arrived");
    expect(service.getState().nextTurn).toBeUndefined();
  });

  it("setOffRoute changes status", () => {
    const service = new NavigationService();
    service.setOffRoute();
    expect(service.getState().status).toBe("off_route");
  });

  it("setArrived changes status", () => {
    const service = new NavigationService();
    service.setArrived();
    expect(service.getState().status).toBe("arrived");
  });
});
