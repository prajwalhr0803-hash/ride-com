/** Body for POST /rides/{id}/sync. */
export interface SyncRideInput {
  /** Batched location points queued offline on the device. */
  points: QueuedLocationPoint[];
}

/** One queued GPS fix awaiting sync, matching the on-device LocationPoint shape. */
export interface QueuedLocationPoint {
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

/** Returned by POST /rides/{id}/sync. */
export interface SyncRideOutput {
  /** Points that were successfully persisted. */
  stored: number;
  /** Points that were skipped as duplicates (same user + seq already stored). */
  skipped: number;
}
