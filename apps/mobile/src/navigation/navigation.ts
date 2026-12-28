import type { NavigationState, Route, RouteChoices } from "./types";

export type Coordinate = [longitude: number, latitude: number];
export type CameraState = "following" | "overview" | "idle";
export type RouteProgressCallback = (state: NavigationState) => void;
export type CameraStateCallback = (state: CameraState) => void;

/** App-owned navigation boundary around the native Mapbox navigation SDK. */
export interface NavigationDriver {
  requestRoutes(origin: Coordinate, destination: Coordinate): Promise<RouteChoices>;
  startNavigation(route: Route): Promise<void>;
  stopNavigation(): void;
  previewRoute(route: Route | null): void;
  releaseRoute(route: Route): void;
  setCameraState(state: CameraState): void;
  subscribeCameraState(callback: CameraStateCallback): () => void;
  subscribeProgress(callback: RouteProgressCallback): () => void;
}

/** Owns route lifetime and route-view versus active-guidance state. */
export class NavigationService {
  private driver: NavigationDriver | null;
  private route: Route | null = null;
  private routes: Route[] = [];
  private navigating = false;
  private callbacks: RouteProgressCallback[] = [];
  private unsubscribeDriver: (() => void) | null = null;
  private cameraState: CameraState = "overview";
  private cameraCallbacks: CameraStateCallback[] = [];
  private unsubscribeCameraDriver: (() => void) | null = null;
  private state: NavigationState = idleState();

  constructor(driver?: NavigationDriver) {
    this.driver = driver ?? null;
  }

  isNavigating(): boolean {
    return this.navigating;
  }

  getState(): NavigationState {
    return { ...this.state };
  }

  getRoute(): Route | null {
    return this.route;
  }

  getSuggestedRoute(): Route | null {
    return this.routes.slice(1).reduce<Route | null>(
      (fastest, candidate) =>
        !fastest || candidate.durationSeconds < fastest.durationSeconds
          ? candidate
          : fastest,
      null,
    );
  }

  selectRoute(routeId: string): Route {
    if (this.navigating) {
      throw new Error("Choose a route before starting navigation.");
    }
    const selected = this.routes.find((route) => route.id === routeId);
    if (!selected) throw new Error("That route option is no longer available.");
    this.route = selected;
    this.driver?.previewRoute(selected);
    this.state = routeOverview(selected);
    this.notifyProgress();
    return selected;
  }

  async planRoute(origin: Coordinate, destination: Coordinate): Promise<Route> {
    if (!this.driver) throw new Error("Mapbox navigation is unavailable.");
    const choices = await this.driver.requestRoutes(origin, destination);
    const previousRoutes = this.routes;
    this.routes = [choices.primary, ...choices.alternatives];
    this.route = choices.primary;
    this.driver.previewRoute(choices.primary);
    this.setCameraState("overview");
    previousRoutes.forEach((previous) => this.driver?.releaseRoute(previous));
    this.state = routeOverview(choices.primary);
    this.notifyProgress();
    return choices.primary;
  }

  async startNavigation(): Promise<void> {
    if (!this.driver) throw new Error("Mapbox navigation is unavailable.");
    if (!this.route) throw new Error("Plan a route before starting navigation.");
    if (this.navigating) return;
    try {
      await this.driver.startNavigation(this.route);
      this.navigating = true;
      this.setCameraState("following");
      this.state = { ...routeOverview(this.route), status: "navigating" };
      this.notifyProgress();
    } catch (error) {
      this.driver.stopNavigation();
      this.driver.previewRoute(this.route);
      this.setCameraState("overview");
      throw error;
    }
  }

  /** Exit guidance but keep its route available to start or resume again. */
  exitNavigation(): void {
    if (!this.driver || !this.route) return;
    this.driver.stopNavigation();
    this.driver.previewRoute(this.route);
    this.setCameraState("overview");
    this.navigating = false;
    this.state = routeOverview(this.route);
    this.notifyProgress();
  }

  /** End the route completely and release its native SDK resources. */
  stopNavigation(): void {
    if (!this.driver) return;
    this.driver.stopNavigation();
    this.driver.previewRoute(null);
    this.setCameraState("overview");
    this.routes.forEach((route) => this.driver?.releaseRoute(route));
    this.routes = [];
    this.route = null;
    this.navigating = false;
    this.state = idleState();
    this.notifyProgress();
  }

  setCameraState(state: CameraState): void {
    this.cameraState = state;
    this.driver?.setCameraState(state);
    this.notifyCameraState();
  }

  onCameraStateChange(callback: CameraStateCallback): () => void {
    this.cameraCallbacks.push(callback);
    if (!this.unsubscribeCameraDriver && this.driver) {
      this.unsubscribeCameraDriver = this.driver.subscribeCameraState((state) => {
        this.cameraState = state;
        this.notifyCameraState();
      });
    }
    callback(this.cameraState);
    return () => {
      this.cameraCallbacks = this.cameraCallbacks.filter((item) => item !== callback);
      if (this.cameraCallbacks.length === 0) {
        this.unsubscribeCameraDriver?.();
        this.unsubscribeCameraDriver = null;
      }
    };
  }

  onRouteProgress(callback: RouteProgressCallback): () => void {
    this.callbacks.push(callback);
    if (!this.unsubscribeDriver && this.driver) {
      this.unsubscribeDriver = this.driver.subscribeProgress((state) => {
        this.state = { ...this.state, ...state };
        this.notifyProgress();
      });
    }
    return () => {
      this.callbacks = this.callbacks.filter((item) => item !== callback);
      if (this.callbacks.length === 0) {
        this.unsubscribeDriver?.();
        this.unsubscribeDriver = null;
      }
    };
  }

  private notifyProgress(): void {
    const current = this.getState();
    this.callbacks.forEach((callback) => callback(current));
  }

  private notifyCameraState(): void {
    this.cameraCallbacks.forEach((callback) => callback(this.cameraState));
  }
}

function idleState(): NavigationState {
  return {
    status: "idle",
    currentLegIndex: 0,
    currentStepIndex: 0,
    distanceToNextTurnMeters: 0,
    distanceRemainingMeters: 0,
    durationRemainingSeconds: 0,
  };
}

function routeOverview(route: Route): NavigationState {
  return {
    ...idleState(),
    distanceRemainingMeters: route.distanceMeters,
    durationRemainingSeconds: route.durationSeconds,
  };
}
