import type { LocationPoint } from "@ride-com/shared/interfaces";

import type {
  NavigationState,
  Route,
  TurnInstruction,
} from "./types";

/** Callback for turn-by-turn instructions. */
export type TurnInstructionCallback = (instruction: TurnInstruction) => void;

/** Callback for route progress updates. */
export type RouteProgressCallback = (state: NavigationState) => void;

/** Interface for the native navigation module. Implemented natively (Swift/Kotlin)
 *  wrapping Mapbox Navigation SDK. The JS bridge calls into these methods. */
export interface NativeNavigationModule {
  startNavigation(routeJson: string): Promise<void>;
  stopNavigation(): Promise<void>;
  updateLocation(
    latitude: number,
    longitude: number,
    timestamp: number,
    speedMs: number,
    headingDeg: number,
    accuracyM: number,
  ): Promise<void>;
  subscribeToTurnInstructions(callback: TurnInstructionCallback): void;
  subscribeToRouteProgress(callback: RouteProgressCallback): void;
  unsubscribeTurnInstructions(): void;
  unsubscribeRouteProgress(): void;
}

/** Navigation service. Bridges to the native Mapbox Navigation SDK module.
 *  Falls back to a no-op stub when the native module is not available
 *  (e.g. in tests or Expo Go). */
export class NavigationService {
  private native: NativeNavigationModule | null = null;
  private turnCallbacks: TurnInstructionCallback[] = [];
  private progressCallbacks: RouteProgressCallback[] = [];
  private navigating = false;
  private currentRoute: Route | null = null;
  private state: NavigationState = {
    status: "idle",
    currentLegIndex: 0,
    currentStepIndex: 0,
    distanceToNextTurnMeters: 0,
    distanceRemainingMeters: 0,
    durationRemainingSeconds: 0,
  };

  constructor(nativeModule?: NativeNavigationModule) {
    this.native = nativeModule ?? null;
  }

  /** Whether navigation is currently active. */
  isNavigating(): boolean {
    return this.navigating;
  }

  /** Current navigation state. */
  getState(): NavigationState {
    return { ...this.state };
  }

  /** Current route, if navigating. */
  getRoute(): Route | null {
    return this.currentRoute;
  }

  /** Start turn-by-turn navigation on the given route. */
  async startNavigation(route: Route): Promise<void> {
    if (this.navigating) {
      await this.stopNavigation();
    }
    this.currentRoute = route;
    this.navigating = true;
    this.state = {
      ...this.state,
      status: "navigating",
      currentLegIndex: 0,
      currentStepIndex: 0,
      distanceRemainingMeters: route.distanceMeters,
      durationRemainingSeconds: route.durationSeconds,
    };
    this.notifyProgress();
    if (this.native) {
      await this.native.startNavigation(JSON.stringify(route));
    }
  }

  /** Stop navigation and reset state. */
  async stopNavigation(): Promise<void> {
    this.navigating = false;
    this.currentRoute = null;
    this.state = {
      status: "idle",
      currentLegIndex: 0,
      currentStepIndex: 0,
      distanceToNextTurnMeters: 0,
      distanceRemainingMeters: 0,
      durationRemainingSeconds: 0,
    };
    this.notifyProgress();
    if (this.native) {
      await this.native.stopNavigation();
      this.native.unsubscribeTurnInstructions();
      this.native.unsubscribeRouteProgress();
    }
    this.turnCallbacks = [];
    this.progressCallbacks = [];
  }

  /** Feed a location update into the navigation engine. Call this from the
   *  background location tracker whenever a new GPS fix arrives. */
  async updateLocation(location: LocationPoint): Promise<void> {
    if (!this.navigating) {
      return;
    }
    this.state.currentLocation = location;
    if (this.native) {
      await this.native.updateLocation(
        location.lat,
        location.lng,
        location.recordedAt,
        location.speedMs,
        location.headingDeg,
        location.accuracyM,
      );
    }
  }

  /** Subscribe to turn-by-turn instructions. Returns an unsubscribe function. */
  onTurnInstruction(callback: TurnInstructionCallback): () => void {
    this.turnCallbacks.push(callback);
    if (this.native && this.turnCallbacks.length === 1) {
      this.native.subscribeToTurnInstructions((instruction) => {
        this.notifyTurnInstruction(instruction);
      });
    }
    return () => {
      this.turnCallbacks = this.turnCallbacks.filter((cb) => cb !== callback);
      if (this.native && this.turnCallbacks.length === 0) {
        this.native.unsubscribeTurnInstructions();
      }
    };
  }

  /** Subscribe to route progress updates. Returns an unsubscribe function. */
  onRouteProgress(callback: RouteProgressCallback): () => void {
    this.progressCallbacks.push(callback);
    if (this.native && this.progressCallbacks.length === 1) {
      this.native.subscribeToRouteProgress((state) => {
        this.state = { ...this.state, ...state };
        this.notifyProgress();
      });
    }
    return () => {
      this.progressCallbacks = this.progressCallbacks.filter(
        (cb) => cb !== callback,
      );
      if (this.native && this.progressCallbacks.length === 0) {
        this.native.unsubscribeRouteProgress();
      }
    };
  }

  /** Called by the native module when a turn instruction is available. */
  private notifyTurnInstruction(instruction: TurnInstruction): void {
    for (const callback of this.turnCallbacks) {
      callback(instruction);
    }
  }

  /** Called by the native module (or internally) when route progress changes. */
  private notifyProgress(): void {
    for (const callback of this.progressCallbacks) {
      callback(this.getState());
    }
  }

  /** Advance to the next turn instruction within the current route.
   *  Used by tests and by the native module when it has no native instruction engine. */
  advanceToNextInstruction(): void {
    if (!this.currentRoute || this.state.currentLegIndex >= this.currentRoute.legs.length) {
      this.state.status = "arrived";
      this.notifyProgress();
      return;
    }
    const leg = this.currentRoute.legs[this.state.currentLegIndex];
    if (this.state.currentStepIndex >= leg.steps.length) {
      this.state.currentLegIndex++;
      this.state.currentStepIndex = 0;
      if (this.state.currentLegIndex >= this.currentRoute.legs.length) {
        this.state.nextTurn = undefined;
        this.state.status = "arrived";
        this.notifyProgress();
        return;
      }
    }
    const nextLeg = this.currentRoute.legs[this.state.currentLegIndex];
    const nextStep = nextLeg.steps[this.state.currentStepIndex];
    if (nextStep) {
      this.state.nextTurn = nextStep;
      this.state.distanceToNextTurnMeters = nextStep.distanceMeters;
      this.state.currentStepIndex++;
      this.notifyProgress();
      for (const callback of this.turnCallbacks) {
        callback(nextStep);
      }
    } else {
      this.state.nextTurn = undefined;
      this.notifyProgress();
    }
  }

  /** Mark the current route as off-route (e.g. GPS deviates from planned path). */
  setOffRoute(): void {
    this.state.status = "off_route";
    this.notifyProgress();
  }

  /** Mark navigation as arrived at destination. */
  setArrived(): void {
    this.state.status = "arrived";
    this.notifyProgress();
  }
}

/** Create a no-op navigation service for environments without the native module
 *  (e.g. Expo Go, tests). All methods are safe no-ops. */
export function createNoOpNavigationService(): NavigationService {
  return new NavigationService();
}
