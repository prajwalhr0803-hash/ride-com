import Navigation, {
  type Route as NativeRoute,
  type RouteProgressEvent,
  type RouteRequestOptions,
} from "@rnmapbox/navigation";
import type { CameraState, RouteProgressCallback, NavigationDriver, Coordinate } from "./navigation";
import type { NavigationState, Route, RouteChoices, TurnDirection, TurnInstruction } from "./types";

export type MapboxNavigationApi = Pick<
  typeof Navigation,
  | "setAccessToken"
  | "requestRoutes"
  | "startActiveGuidance"
  | "stopNavigation"
  | "previewRoute"
  | "setCameraState"
  | "addCameraStateListener"
  | "addRouteProgressListener"
  | "addOffRouteListener"
  | "addArriveListener"
>;

const TURN_TYPES: Record<string, TurnDirection> = {
  depart: "depart",
  arrive: "arrive",
  slight_left: "slight_left",
  left: "left",
  sharp_left: "sharp_left",
  uturn_left: "uturn_left",
  slight_right: "slight_right",
  right: "right",
  sharp_right: "sharp_right",
  uturn_right: "uturn_right",
};

/** Adapt the Mapbox Navigation SDK to RideCom's route and progress contracts. */
export class MapboxNavigationDriver implements NavigationDriver {
  private nativeRoutes = new Map<string, NativeRoute>();
  private activeRoute: Route | null = null;
  private routeSequence = 0;
  private lastProgress: NavigationState = emptyProgress();
  private tokenReady: boolean;

  constructor(
    private accessToken: string,
    private api: MapboxNavigationApi = Navigation,
  ) {
    this.tokenReady = accessToken.trim().length > 0;
    if (this.tokenReady) api.setAccessToken(accessToken);
  }

  async requestRoutes(origin: Coordinate, destination: Coordinate): Promise<RouteChoices> {
    if (!this.tokenReady) {
      throw new Error("Set EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN to plan a route.");
    }
    const options: RouteRequestOptions = {
      waypoints: [origin, destination],
      profile: "driving",
      alternatives: true,
      language: "en",
      units: "metric",
    };
    const response = await this.api.requestRoutes(options);
    const primary = fromNativeRoute(`ride-route-${++this.routeSequence}`, response.main);
    this.nativeRoutes.set(primary.id, response.main);
    const alternatives = response.alternatives.map((nativeRoute) => {
      const alternative = fromNativeRoute(
        `ride-route-${++this.routeSequence}`,
        nativeRoute,
      );
      this.nativeRoutes.set(alternative.id, nativeRoute);
      return alternative;
    });
    return { primary, alternatives };
  }

  async startNavigation(route: Route): Promise<void> {
    const nativeRoute = this.getNativeRoute(route);
    this.activeRoute = route;
    await this.api.startActiveGuidance(nativeRoute, { simulate: false });
  }

  stopNavigation(): void {
    this.api.stopNavigation();
    this.activeRoute = null;
  }

  previewRoute(route: Route | null): void {
    this.api.previewRoute(route ? this.getNativeRoute(route) : null);
  }

  releaseRoute(route: Route): void {
    const nativeRoute = this.nativeRoutes.get(route.id);
    if (!nativeRoute) return;
    this.nativeRoutes.delete(route.id);
    if (!nativeRoute.isReleased) nativeRoute.release();
  }

  setCameraState(state: CameraState): void {
    this.api.setCameraState(state);
  }

  subscribeCameraState(callback: (state: CameraState) => void): () => void {
    const subscription = this.api.addCameraStateListener(callback);
    return () => subscription.remove();
  }

  subscribeProgress(callback: RouteProgressCallback): () => void {
    let active = true;
    const emit = (state: NavigationState) => {
      if (!active) return;
      this.lastProgress = state;
      callback(state);
    };
    const progressSubscription = this.api.addRouteProgressListener((event) => {
      if (!this.activeRoute) return;
      emit(progressFromEvent(this.activeRoute, event));
    });
    const offRouteSubscription = this.api.addOffRouteListener((offRoute) => {
      if (!this.activeRoute) return;
      emit({ ...this.lastProgress, status: offRoute ? "off_route" : "navigating" });
    });
    const arriveSubscription = this.api.addArriveListener((event) => {
      if (!event.isFinalDestination || !this.activeRoute) return;
      emit({ ...this.lastProgress, status: "arrived" });
    });
    return () => {
      active = false;
      progressSubscription.remove();
      offRouteSubscription.remove();
      arriveSubscription.remove();
    };
  }

  private getNativeRoute(route: Route): NativeRoute {
    const nativeRoute = this.nativeRoutes.get(route.id);
    if (!nativeRoute || nativeRoute.isReleased) {
      throw new Error("The planned route is no longer available. Plan it again.");
    }
    return nativeRoute;
  }
}

function fromNativeRoute(id: string, route: NativeRoute): Route {
  return {
    id,
    geometry: {
      type: "LineString",
      coordinates: route.geometry.coordinates.map(
        ([longitude, latitude]): [number, number] => [longitude, latitude],
      ),
    },
    distanceMeters: route.distance,
    durationSeconds: route.expectedTravelTime,
    legs: route.legs.map((leg) => ({
      distanceMeters: leg.distance,
      durationSeconds: leg.expectedTravelTime,
      steps: leg.steps.map((step) => ({
        type: turnDirection(step.maneuverType, step.maneuverModifier),
        maneuverType: step.maneuverType,
        instruction: step.instruction,
        distanceMeters: step.distance,
        durationSeconds: step.expectedTravelTime,
        streetName: step.name || undefined,
      })),
    })),
  };
}

function progressFromEvent(route: Route, event: RouteProgressEvent): NavigationState {
  const step = route.legs[event.legIndex]?.steps[event.stepIndex];
  const nextTurn: TurnInstruction | undefined = step
    ? { ...step, distanceMeters: event.stepDistanceRemaining }
    : undefined;
  return {
    status: "navigating",
    currentLegIndex: event.legIndex,
    currentStepIndex: event.stepIndex,
    distanceToNextTurnMeters: event.stepDistanceRemaining,
    distanceRemainingMeters: event.distanceRemaining,
    durationRemainingSeconds: event.durationRemaining,
    nextTurn,
  };
}

function turnDirection(type: string, modifier: string): TurnDirection {
  if (type === "arrive" || type === "depart") return type;
  const normalized = modifier.toLowerCase().replace(/[\s-]+/g, "_");
  return TURN_TYPES[normalized] ?? "straight";
}

function emptyProgress(): NavigationState {
  return {
    status: "idle",
    currentLegIndex: 0,
    currentStepIndex: 0,
    distanceToNextTurnMeters: 0,
    distanceRemainingMeters: 0,
    durationRemainingSeconds: 0,
  };
}
