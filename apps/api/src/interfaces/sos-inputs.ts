/** Body for POST /rides/{id}/sos. */
export interface SosInput {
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
  /** Optional free-text note from the rider. */
  message?: string;
}

/** Returned by POST /rides/{id}/sos. */
export interface SosOutput {
  /** The ride event id. */
  eventId: string;
  /** When the SOS was triggered, ms since epoch. */
  triggeredAt: number;
}

/** Payload broadcast to ride members when an SOS is triggered. */
export interface SosEvent {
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
  message?: string;
}
