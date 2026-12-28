/** Separation alert constants from the architecture doc. */
/** Alert when a gap stays above this distance (metres) for the alert duration. */
export const SEPARATION_ALERT_DISTANCE_M = 2000;
/** Clear the alert when the gap drops below this distance (metres). */
export const SEPARATION_CLEAR_DISTANCE_M = 1500;
/** How long a gap must stay above alert distance before triggering (ms). */
export const SEPARATION_ALERT_DURATION_MS = 20000;
/** A position older than this (ms) is considered lost contact. */
export const SEPARATION_STALE_THRESHOLD_MS = 30000;

/** One rider's latest position. */
export interface RiderPosition {
  userId: string;
  lat: number;
  lng: number;
  /** Device time, ms since epoch. */
  recordedAt: number;
  /** Whether the rider is paused at a fuel/food stop. */
  onStop: boolean;
}

/** Gap between two consecutive riders. */
export interface SeparationGap {
  riderAId: string;
  riderBId: string;
  distanceMeters: number;
}

/** An active separation or lost-contact alert. */
export interface SeparationAlert {
  rideId: string;
  riderAId: string;
  riderBId: string;
  type: "separation" | "lost-contact";
  /** Distance in metres (null for lost-contact). */
  distanceMeters: number | null;
  /** Last seen time, ms since epoch (null for separation). */
  lastSeenAt: number | null;
  /** When the alert was raised, ms since epoch. */
  alertedAt: number;
}

/** Result of checking separation for a ride. */
export interface SeparationResult {
  rideId: string;
  gaps: SeparationGap[];
  alerts: SeparationAlert[];
}
