import type { NavigationState, Route } from "./types";

export type Coordinate = [longitude: number, latitude: number];
export type CameraState = "following" | "overview";
export type RouteProgressCallback = (state: NavigationState) => void;

/** App-owned navigation boundary around the native Mapbox navigation SDK. */
export interface NavigationDriver {
  requestRoute(origin: Coordinate, destination: Coordinate): Promise<Route>;
  startNavigation(route: Route): Promise<void>;
  stopNavigation(): void;
  previewRoute(route: Route | null): void;
  releaseRoute(route: Route): void;
  setCameraState(state: CameraState): void;
  subscribeProgress(callback: RouteProgressCallback): () => void;
}

/** Owns route lifetime and route-view versus active-guidance state. */
export class NavigationService {
  private driver: NavigationDriver | null;
  private route: Route | null = null;
  private navigating = false;
  private callbacks: RouteProgressCallback[] = [];
  private unsubscribeDriver: (() => void) | null = null;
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

  async planRoute(origin: Coordinate, destination: Coordinate): Promise<Route> {
    if (!this.driver) throw new Error("Mapbox navigation is unavailable.");
    const nextRoute = await this.driver.requestRoute(origin, destination);
    const previousRoute = this.route;
    this.route = nextRoute;
    this.driver.previewRoute(nextRoute);
    this.driver.setCameraState("overview");
    if (previousRoute && previousRoute !== nextRoute) {
      this.driver.releaseRoute(previousRoute);
    }
    this.state = routeOverview(nextRoute);
    this.notifyProgress();
    return nextRoute;
  }

  async startNavigation(): Promise<void> {
    if (!this.driver) throw new Error("Mapbox navigation is unavailable.");
    if (!this.route) throw new Error("Plan a route before starting navigation.");
    if (this.navigating) return;
    try {
      await this.driver.startNavigation(this.route);
      this.navigating = true;
      this.driver.setCameraState("following");
      this.state = { ...routeOverview(this.route), status: "navigating" };
      this.notifyProgress();
    } catch (error) {
      this.driver.stopNavigation();
      this.driver.previewRoute(this.route);
      this.driver.setCameraState("overview");
      throw error;
    }
  }

  /** Exit guidance but keep its route available to start or resume again. */
  exitNavigation(): void {
    if (!this.driver || !this.route) return;
    this.driver.stopNavigation();
    this.driver.previewRoute(this.route);
    this.driver.setCameraState("overview");
    this.navigating = false;
    this.state = routeOverview(this.route);
    this.notifyProgress();
  }

  /** End the route completely and release its native SDK resources. */
  stopNavigation(): void {
    if (!this.driver) return;
    this.driver.stopNavigation();
    this.driver.previewRoute(null);
    this.driver.setCameraState("overview");
    if (this.route) this.driver.releaseRoute(this.route);
    this.route = null;
    this.navigating = false;
    this.state = idleState();
    this.notifyProgress();
  }

  setCameraState(state: CameraState): void {
    this.driver?.setCameraState(state);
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
