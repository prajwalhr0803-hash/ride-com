/** Body for POST /rides/{id}/pullover. */
export interface PulloverInput {
  /** Rider's current latitude. */
  lat: number;
  /** Rider's current longitude. */
  lng: number;
  /** Metres per second. */
  speedMs?: number;
  /** Degrees from true north. */
  headingDeg?: number;
  /** Horizontal accuracy in metres. */
  accuracyM?: number;
}

/** Returned by POST /rides/{id}/pullover. */
export interface PulloverOutput {
  /** The ride event id. */
  eventId: string;
  /** When the pullover was triggered, ms since epoch. */
  triggeredAt: number;
}

/** Payload broadcast to ride members when a pullover is triggered. */
export interface PulloverEvent {
  eventId: string;
  rideId: string;
  userId: string;
  userName: string;
  lat: number;
  lng: number;
  triggeredAt: number;
  speedMs?: number;
  headingDeg?: number;
  accuracyM?: number;
}
