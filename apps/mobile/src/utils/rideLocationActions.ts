import type { QueuedPoint } from "../interfaces/offline";
import type { LocationFix, LocationTracker } from "../location/locationTracker";
import { locationPoint } from "./locationPoint";

/** Run ride GPS actions while keeping permission and tracking feedback visible. */
export async function locateRide(options: {
  rideId: string | null;
  userId: string | null;
  getFix: () => Promise<LocationFix>;
  setPoint: (point: QueuedPoint) => void;
  setStatus: (status: string) => void;
}): Promise<boolean> {
  const { rideId, userId, getFix, setPoint, setStatus } = options;
  if (!rideId || !userId) return false;
  setStatus("Finding your location…");
  try {
    setPoint(locationPoint(await getFix(), rideId, userId, -1));
    setStatus("Location updated.");
    return true;
  } catch {
    setStatus("Location unavailable — allow location access and try again.");
    return false;
  }
}

/** Toggle a ride's tracker and report start, stop, permission, or provider failures. */
export async function toggleRideTracking(options: {
  getTracker: () => LocationTracker;
  trackingRef: { current: boolean };
  setTracking: (tracking: boolean) => void;
  setStatus: (status: string) => void;
}): Promise<void> {
  const { getTracker, trackingRef, setTracking, setStatus } = options;
  let tracker: LocationTracker;
  try {
    tracker = getTracker();
  } catch {
    trackingRef.current = false;
    setTracking(false);
    setStatus("Location tracking unavailable — join a ride and retry.");
    return;
  }
  if (trackingRef.current) {
    try {
      tracker.stop();
    } catch {
      setStatus("Could not stop location tracking — retry.");
      return;
    }
    trackingRef.current = false;
    setTracking(false);
    setStatus("Location tracking stopped.");
    return;
  }
  setStatus("Starting location tracking…");
  try {
    const { status } = await tracker.start();
    trackingRef.current = status === "granted";
    setTracking(trackingRef.current);
    setStatus(
      trackingRef.current
        ? "Location tracking started."
        : "Location access denied — allow permission and try again.",
    );
  } catch {
    trackingRef.current = false;
    setTracking(false);
    setStatus("Could not start location tracking — check permission and retry.");
  }
}
