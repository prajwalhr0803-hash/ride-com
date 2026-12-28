import { describe, expect, it, vi } from "vitest";
import type { NavigationDriver } from "./navigation";
import { NavigationService } from "./navigation";
import type { NavigationState, Route } from "./types";

const route: Route = {
  id: "route-1",
  geometry: { type: "LineString", coordinates: [[77.5, 12.9], [77.6, 13]] },
  distanceMeters: 5000,
  durationSeconds: 300,
  legs: [],
};
const alternative: Route = { ...route, id: "route-2", durationSeconds: 240 };

function makeDriver(alternatives: Route[] = []) {
  let onProgress: ((state: NavigationState) => void) | undefined;
  let onCameraState: ((state: "following" | "overview" | "idle") => void) | undefined;
  const driver: NavigationDriver = {
    requestRoutes: vi.fn().mockResolvedValue({ primary: route, alternatives }),
    startNavigation: vi.fn().mockResolvedValue(undefined),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    releaseRoute: vi.fn(),
    setCameraState: vi.fn(),
    subscribeCameraState: vi.fn((callback) => {
      onCameraState = callback;
      return () => {
        onCameraState = undefined;
      };
    }),
    subscribeProgress: vi.fn((callback) => {
      onProgress = callback;
      return () => {
        onProgress = undefined;
      };
    }),
  };
  return {
    driver,
    emitProgress: (state: NavigationState) => onProgress?.(state),
    emitCameraState: (state: "following" | "overview" | "idle") => onCameraState?.(state),
  };
}

describe("NavigationService", () => {
  it("plans a route and exposes its preview metrics", async () => {
    const { driver } = makeDriver();
    const service = new NavigationService(driver);

    await expect(service.planRoute([77.5, 12.9], [77.6, 13])).resolves.toBe(route);
    expect(driver.requestRoutes).toHaveBeenCalledWith([77.5, 12.9], [77.6, 13]);
    expect(driver.previewRoute).toHaveBeenCalledWith(route);
    expect(driver.setCameraState).toHaveBeenCalledWith("overview");
    expect(service.getState().distanceRemainingMeters).toBe(5000);
    expect(service.getRoute()).toBe(route);
  });

  it("exits to route overview and can resume the same route", async () => {
    const { driver } = makeDriver();
    const service = new NavigationService(driver);
    await service.planRoute([77.5, 12.9], [77.6, 13]);

    await service.startNavigation();
    expect(service.isNavigating()).toBe(true);
    expect(service.getState().status).toBe("navigating");

    service.exitNavigation();
    expect(service.isNavigating()).toBe(false);
    expect(service.getRoute()).toBe(route);
    expect(service.getState().status).toBe("idle");
    expect(driver.previewRoute).toHaveBeenLastCalledWith(route);
    expect(driver.setCameraState).toHaveBeenLastCalledWith("overview");

    await service.startNavigation();
    expect(driver.startNavigation).toHaveBeenCalledTimes(2);
    expect(service.isNavigating()).toBe(true);
  });

  it("releases the native route when navigation is ended", async () => {
    const { driver } = makeDriver();
    const service = new NavigationService(driver);
    await service.planRoute([77.5, 12.9], [77.6, 13]);

    service.stopNavigation();
    expect(driver.stopNavigation).toHaveBeenCalledOnce();
    expect(driver.previewRoute).toHaveBeenLastCalledWith(null);
    expect(driver.releaseRoute).toHaveBeenCalledWith(route);
    expect(driver.setCameraState).toHaveBeenLastCalledWith("overview");
    expect(service.getRoute()).toBeNull();
    expect(service.getState().status).toBe("idle");
  });

  it("suggests the fastest alternative and keeps the primary until selected", async () => {
    const { driver } = makeDriver([alternative]);
    const service = new NavigationService(driver);

    await service.planRoute([77.5, 12.9], [77.6, 13]);

    expect(service.getSuggestedRoute()).toBe(alternative);
    expect(service.getRoute()).toBe(route);
    expect(driver.previewRoute).toHaveBeenLastCalledWith(route);

    expect(service.selectRoute(alternative.id)).toBe(alternative);
    expect(service.getRoute()).toBe(alternative);
    expect(driver.previewRoute).toHaveBeenLastCalledWith(alternative);
  });

  it("releases every route choice when the route is ended", async () => {
    const { driver } = makeDriver([alternative]);
    const service = new NavigationService(driver);
    await service.planRoute([77.5, 12.9], [77.6, 13]);

    service.stopNavigation();

    expect(driver.releaseRoute).toHaveBeenCalledWith(route);
    expect(driver.releaseRoute).toHaveBeenCalledWith(alternative);
    expect(service.getSuggestedRoute()).toBeNull();
  });

  it("forwards route progress and removes the SDK subscription after the last listener", async () => {
    const { driver, emitProgress } = makeDriver();
    const service = new NavigationService(driver);
    const listener = vi.fn();
    const unsubscribe = service.onRouteProgress(listener);
    const progress: NavigationState = {
      status: "navigating",
      currentLegIndex: 0,
      currentStepIndex: 1,
      distanceToNextTurnMeters: 250,
      distanceRemainingMeters: 3200,
      durationRemainingSeconds: 180,
    };

    emitProgress(progress);
    expect(listener).toHaveBeenLastCalledWith(progress);
    expect(service.getState().distanceRemainingMeters).toBe(3200);
    unsubscribe();
    expect(driver.subscribeProgress).toHaveBeenCalledOnce();
  });

  it("tracks camera state changes from navigation gestures", () => {
    const { driver, emitCameraState } = makeDriver();
    const service = new NavigationService(driver);
    const listener = vi.fn();
    const unsubscribe = service.onCameraStateChange(listener);

    expect(listener).toHaveBeenLastCalledWith("overview");
    emitCameraState("idle");
    expect(listener).toHaveBeenLastCalledWith("idle");
    service.setCameraState("following");
    expect(driver.setCameraState).toHaveBeenCalledWith("following");
    unsubscribe();
  });

  it("surfaces missing driver and route errors instead of showing false success", async () => {
    const service = new NavigationService();
    await expect(service.planRoute([77.5, 12.9], [77.6, 13])).rejects.toThrow(
      "Mapbox navigation is unavailable.",
    );
    await expect(service.startNavigation()).rejects.toThrow(
      "Mapbox navigation is unavailable.",
    );
  });
});
