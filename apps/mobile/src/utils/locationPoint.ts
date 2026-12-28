import type { QueuedPoint } from "../interfaces/offline";
import type { LocationFix } from "../location/locationTracker";

/** Convert a GPS fix into the shared offline location-point shape. */
export function locationPoint(
  fix: LocationFix,
  rideId: string,
  userId: string,
  seq: number,
  batteryPct = -1,
): QueuedPoint {
  return {
    rideId,
    userId,
    recordedAt: fix.timestamp,
    seq,
    lat: fix.coords.latitude,
    lng: fix.coords.longitude,
    speedMs: fix.coords.speed ?? 0,
    headingDeg: fix.coords.heading ?? 0,
    accuracyM: fix.coords.accuracy,
    batteryPct,
  };
}
