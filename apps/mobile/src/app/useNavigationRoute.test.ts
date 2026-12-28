import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { QueuedPoint } from "../interfaces/offline";
import type { NavigationDriver } from "../navigation/navigation";
import { NavigationService } from "../navigation/navigation";
import type { Route, RouteChoices } from "../navigation/types";
import { useNavigationRoute } from "./useNavigationRoute";

afterEach(cleanup);

const route: Route = {
  id: "route-1",
  geometry: { type: "LineString", coordinates: [[77.5, 12.9], [77.6, 13]] },
  distanceMeters: 2400,
  durationSeconds: 900,
  legs: [],
};
const alternative: Route = { ...route, id: "route-2", durationSeconds: 600 };
const position: QueuedPoint = {
  lat: 12.9,
  lng: 77.5,
  speedMs: 0,
  headingDeg: 0,
  accuracyM: 5,
  recordedAt: 0,
  rideId: "ride-1",
  userId: "user-1",
  seq: 1,
  batteryPct: 90,
};

function makeRouteHook(choices: RouteChoices) {
  const driver: NavigationDriver = {
    requestRoutes: vi.fn(async () => choices),
    startNavigation: vi.fn(async () => undefined),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    releaseRoute: vi.fn(),
    setCameraState: vi.fn(),
    subscribeCameraState: vi.fn(() => () => undefined),
    subscribeProgress: vi.fn(() => () => undefined),
  };
  const navigation = new NavigationService(driver);
  const onMessage = vi.fn();
  const hook = renderHook(() => useNavigationRoute({
    navigation,
    position,
    locate: vi.fn(async () => true),
    onMessage,
  }));
  return { ...hook, navigation, driver, onMessage };
}

describe("useNavigationRoute", () => {
  it("keeps the primary until the rider accepts the suggested route", async () => {
    const { result, navigation, driver } = makeRouteHook({
      primary: route,
      alternatives: [alternative],
    });
    act(() => result.current.selectDestination([77.6, 13]));
    await waitFor(() => expect(result.current.route).toBe(route));
    expect(result.current.suggestion).toBe(alternative);

    act(() => result.current.acceptSuggestion());

    expect(result.current.route).toBe(alternative);
    expect(result.current.timeSavedSeconds).toBe(300);
    expect(navigation.getRoute()).toBe(alternative);
    expect(driver.previewRoute).toHaveBeenLastCalledWith(alternative);
  });

  it("keeps the primary route after the suggestion is rejected", async () => {
    const { result, navigation } = makeRouteHook({
      primary: route,
      alternatives: [alternative],
    });
    act(() => result.current.selectDestination([77.6, 13]));
    await waitFor(() => expect(result.current.suggestion).toBe(alternative));

    act(() => result.current.rejectSuggestion());

    expect(result.current.route).toBe(route);
    expect(result.current.suggestion).toBeNull();
    expect(navigation.getRoute()).toBe(route);
  });
});
