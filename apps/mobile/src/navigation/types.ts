import type { LocationPoint } from "@ride-com/shared/interfaces";

/** Direction of an upcoming turn or maneuver. */
export type TurnDirection =
  | "depart"
  | "straight"
  | "slight_left"
  | "left"
  | "sharp_left"
  | "uturn_left"
  | "uturn_right"
  | "sharp_right"
  | "right"
  | "slight_right"
  | "merge"
  | "fork_left"
  | "fork_right"
  | "exit_ramp"
  | "roundabout"
  | "arrive";

/** One turn instruction from the navigation engine. */
export interface TurnInstruction {
  /** Type of maneuver. */
  type: TurnDirection;
  /** Mapbox maneuver kind, when provided by the routing engine. */
  maneuverType?: string;
  /** Human-readable instruction, e.g. "Turn left onto Main St". */
  instruction: string;
  /** Distance to the turn in metres. */
  distanceMeters: number;
  /** Estimated time to the turn in seconds. */
  durationSeconds: number;
  /** Street name to turn onto, if known. */
  streetName?: string;
  /** Exit number for highway exits, if known. */
  exitNumber?: string;
}

/** One leg of a multi-leg route. */
export interface RouteLeg {
  /** Distance of this leg in metres. */
  distanceMeters: number;
  /** Estimated duration in seconds. */
  durationSeconds: number;
  /** Turn-by-turn instructions for this leg. */
  steps: TurnInstruction[];
}

/** Route geometry in GeoJSON LineString format ([lng, lat] pairs). */
export interface RouteGeometry {
  type: "LineString";
  coordinates: [number, number][];
}

/** A complete route from the navigation engine. */
export interface Route {
  /** Route identifier. */
  id: string;
  /** Route geometry. */
  geometry: RouteGeometry;
  /** Total distance in metres. */
  distanceMeters: number;
  /** Estimated duration in seconds. */
  durationSeconds: number;
  /** Route legs. */
  legs: RouteLeg[];
}

/** Primary route and any alternatives returned by the routing engine. */
export interface RouteChoices {
  primary: Route;
  alternatives: Route[];
}

/** Current navigation state. */
export interface NavigationState {
  /** Current navigation status. */
  status: "idle" | "navigating" | "rerouting" | "arrived" | "off_route";
  /** Index of the current leg. */
  currentLegIndex: number;
  /** Index of the current step within the leg. */
  currentStepIndex: number;
  /** Distance to the next turn in metres. */
  distanceToNextTurnMeters: number;
  /** Distance remaining to the destination in metres. */
  distanceRemainingMeters: number;
  /** Estimated time remaining in seconds. */
  durationRemainingSeconds: number;
  /** The upcoming turn instruction, if any. */
  nextTurn?: TurnInstruction;
  /** Current device location, if available. */
  currentLocation?: LocationPoint;
}
