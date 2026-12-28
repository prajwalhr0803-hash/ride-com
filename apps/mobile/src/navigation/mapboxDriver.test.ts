import { describe, expect, it, vi } from "vitest";
import type {
  Route as NativeRoute,
  RouteProgressEvent,
} from "@rnmapbox/navigation";
import type { MapboxNavigationApi } from "./mapboxDriver";
import { MapboxNavigationDriver } from "./mapboxDriver";
import type { NavigationState } from "./types";

vi.mock("@rnmapbox/navigation", () => ({
  default: {},
  Navigation: {},
}));

function nativeRoute(): NativeRoute {
  let released = false;
  return {
    distance: 5000,
    expectedTravelTime: 300,
    geometry: {
      type: "LineString",
      coordinates: [[77.5, 12.9], [77.6, 13]],
    },
    legs: [{
      distance: 5000,
      expectedTravelTime: 300,
      stepCount: 1,
      summary: "Main Road",
      steps: [{
        instruction: "Turn left onto Main St",
        distance: 500,
        expectedTravelTime: 30,
        maneuverType: "turn",
        maneuverModifier: "left",
        name: "Main St",
      }],
    }],
    get isReleased() {
      return released;
    },
    release: () => {
      released = true;
    },
  };
}

function progressEvent(): RouteProgressEvent {
  return {
    distanceRemaining: 4200,
    distanceTraveled: 800,
    durationRemaining: 240,
    fractionTraveled: 0.16,
    stepDistanceRemaining: 320,
    maneuverInstruction: "Turn left onto Main St",
    maneuverComponents: [],
    maneuverType: "turn",
    maneuverModifier: "left",
    secondaryInstruction: "",
    secondaryComponents: [],
    subInstruction: "",
    lanes: [],
    legIndex: 0,
    stepIndex: 0,
  };
}

function makeApi() {
  const main = nativeRoute();
  const alternativeRelease = vi.fn();
  const alternative = {
    ...nativeRoute(),
    expectedTravelTime: 240,
    release: alternativeRelease,
  };
  let onProgress: ((event: RouteProgressEvent) => void) | undefined;
  let onOffRoute: ((offRoute: boolean) => void) | undefined;
  let onArrive: ((event: { isFinalDestination: boolean }) => void) | undefined;
  let onCameraState: ((state: "following" | "overview" | "idle") => void) | undefined;
  const progressSubscription = { remove: vi.fn() };
  const offRouteSubscription = { remove: vi.fn() };
  const arriveSubscription = { remove: vi.fn() };
  const cameraSubscription = { remove: vi.fn() };
  const api: MapboxNavigationApi = {
    setAccessToken: vi.fn(),
    requestRoutes: vi.fn(async () => ({
      main,
      alternatives: [alternative],
    })),
    startActiveGuidance: vi.fn(async () => undefined),
    stopNavigation: vi.fn(),
    previewRoute: vi.fn(),
    setCameraState: vi.fn(),
    addRouteProgressListener: vi.fn((callback) => {
      onProgress = callback;
      return progressSubscription;
    }),
    addOffRouteListener: vi.fn((callback) => {
      onOffRoute = callback;
      return offRouteSubscription;
    }),
    addArriveListener: vi.fn((callback) => {
      onArrive = callback;
      return arriveSubscription;
    }),
    addCameraStateListener: vi.fn((callback) => {
      onCameraState = callback;
      return cameraSubscription;
    }),
  };
  return {
    api,
    main,
    alternativeRelease,
    emitProgress: (event: RouteProgressEvent) => onProgress?.(event),
    emitOffRoute: (offRoute: boolean) => onOffRoute?.(offRoute),
    emitArrive: (isFinalDestination: boolean) => onArrive?.({ isFinalDestination }),
    emitCameraState: (state: "following" | "overview" | "idle") => onCameraState?.(state),
    progressSubscription,
    offRouteSubscription,
    arriveSubscription,
    cameraSubscription,
  };
}

describe("MapboxNavigationDriver", () => {
  it("forwards navigation camera state changes and removes the SDK listener", () => {
    const { api, emitCameraState, cameraSubscription } = makeApi();
    const driver = new MapboxNavigationDriver("", api);
    const listener = vi.fn();
    const unsubscribe = driver.subscribeCameraState(listener);

    emitCameraState("idle");
    expect(listener).toHaveBeenCalledWith("idle");
    unsubscribe();
    expect(cameraSubscription.remove).toHaveBeenCalledOnce();
  });

  it("requests driving routes and retains alternatives for selection", async () => {
    const { api, main, alternativeRelease } = makeApi();
    const driver = new MapboxNavigationDriver("pk.test", api);
    const { primary: route, alternatives } = await driver.requestRoutes(
      [77.5, 12.9],
      [77.6, 13],
    );

    expect(api.setAccessToken).toHaveBeenCalledWith("pk.test");
    expect(api.requestRoutes).toHaveBeenCalledWith({
      waypoints: [[77.5, 12.9], [77.6, 13]],
      profile: "driving",
      alternatives: true,
      language: "en",
      units: "metric",
    });
    expect(alternatives).toHaveLength(1);
    expect(alternatives[0].durationSeconds).toBe(240);
    expect(alternativeRelease).not.toHaveBeenCalled();
    expect(route.geometry.coordinates).toEqual([[77.5, 12.9], [77.6, 13]]);
    expect(route.legs[0].steps[0].type).toBe("left");
    expect(route.legs[0].steps[0].streetName).toBe("Main St");

    await driver.startNavigation(route);
    expect(api.startActiveGuidance).toHaveBeenCalledWith(main, { simulate: false });
    driver.releaseRoute(alternatives[0]);
    expect(alternativeRelease).toHaveBeenCalledOnce();
  });

  it("maps live progress, off-route, and arrival events to RideCom state", async () => {
    const { api, emitProgress, emitOffRoute, emitArrive } = makeApi();
    const driver = new MapboxNavigationDriver("pk.test", api);
    const { primary: route } = await driver.requestRoutes(
      [77.5, 12.9],
      [77.6, 13],
    );
    await driver.startNavigation(route);
    const onProgress = vi.fn<(state: NavigationState) => void>();
    const unsubscribe = driver.subscribeProgress(onProgress);

    emitProgress(progressEvent());
    const progress = onProgress.mock.calls.at(-1)?.[0];
    expect(progress).toBeDefined();
    expect(progress?.distanceRemainingMeters).toBe(4200);
    expect(progress?.nextTurn?.instruction).toBe("Turn left onto Main St");
    expect(progress?.nextTurn?.distanceMeters).toBe(320);

    emitOffRoute(true);
    expect(onProgress.mock.calls.at(-1)?.[0].status).toBe("off_route");
    emitArrive(true);
    expect(onProgress.mock.calls.at(-1)?.[0].status).toBe("arrived");

    unsubscribe();
  });

  it("rejects route requests without an access token and releases completed routes", async () => {
    const { api, main } = makeApi();
    const driver = new MapboxNavigationDriver("", api);
    await expect(driver.requestRoutes([77.5, 12.9], [77.6, 13])).rejects.toThrow(
      "Set EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN to plan a route.",
    );
    expect(api.requestRoutes).not.toHaveBeenCalled();

    const readyDriver = new MapboxNavigationDriver("pk.test", api);
    const { primary: route } = await readyDriver.requestRoutes(
      [77.5, 12.9],
      [77.6, 13],
    );
    expect(route.id).toBe("ride-route-1");
    readyDriver.releaseRoute(route);
    expect(main.isReleased).toBe(true);
    expect(api.previewRoute).not.toHaveBeenCalled();
    await expect(readyDriver.startNavigation(route)).rejects.toThrow(
      "The planned route is no longer available. Plan it again.",
    );
  });
});
