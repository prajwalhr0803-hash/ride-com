/** One GPS fix streamed during a ride. Field set is fixed by the architecture doc. */
export interface LocationPoint {
  rideId: string;
  userId: string;
  /** Device time, ms since epoch. */
  recordedAt: number;
  /** Per-rider sequence number so replays never duplicate a point. */
  seq: number;
  lat: number;
  lng: number;
  /** Metres per second. */
  speedMs: number;
  /** Degrees from true north. */
  headingDeg: number;
  /** Horizontal accuracy in metres. */
  accuracyM: number;
  /** Battery level 0-100 when recorded. */
  batteryPct: number;
}

/** Event names broadcast on a ride channel. Payloads land with the API. */
export type RideSocketEvent =
  | "position"
  | "member_status"
  | "sos"
  | "pullover"
  | "separation"
  | "route_updated"
  | "stop_added";
