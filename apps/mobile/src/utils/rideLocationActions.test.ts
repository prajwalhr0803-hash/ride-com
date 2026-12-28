import { describe, expect, it, vi } from "vitest";
import type { LocationFix, LocationProvider } from "../location/locationTracker";
import { LocationTracker } from "../location/locationTracker";
import { QueueStore } from "./offlineStore";
import { locateRide, toggleRideTracking } from "./rideLocationActions";

const fix: LocationFix = {
  coords: {
    latitude: 12.9716,
    longitude: 77.5946,
    speed: 8,
    heading: 90,
    accuracy: 5,
  },
  timestamp: 1000,
};

function trackerFor(status: string, watchError?: Error) {
  const provider: LocationProvider = {
    requestForegroundPermissionsAsync: vi.fn(async () => ({ status })),
    watchPositionAsync: vi.fn(async () => {
      if (watchError) throw watchError;
      return { subscription: { remove: vi.fn() } };
    }),
  };
  const store = {
    enqueue: vi.fn(),
    count: vi.fn(() => 0),
  } as unknown as QueueStore;
  return new LocationTracker(store, provider, "ride-1", "user-1");
}

describe("rideLocationActions", () => {
  it("locates once and updates the current ride point", async () => {
    const setPoint = vi.fn();
    const setStatus = vi.fn();
    const result = await locateRide({
      rideId: "ride-1",
      userId: "user-1",
      getFix: vi.fn(async () => fix),
      setPoint,
      setStatus,
    });

    expect(result).toBe(true);
    expect(setPoint).toHaveBeenCalledWith(
      expect.objectContaining({ rideId: "ride-1", userId: "user-1", seq: -1 }),
    );
    expect(setStatus).toHaveBeenLastCalledWith("Location updated.");
  });

  it("does not request a location without an active ride", async () => {
    const getFix = vi.fn(async () => fix);
    const result = await locateRide({
      rideId: null,
      userId: "user-1",
      getFix,
      setPoint: vi.fn(),
      setStatus: vi.fn(),
    });
    expect(result).toBe(false);
    expect(getFix).not.toHaveBeenCalled();
  });

  it("toggles tracking state and reports a denied permission", async () => {
    const trackingRef = { current: false };
    const setTracking = vi.fn();
    const setStatus = vi.fn();
    await toggleRideTracking({
      getTracker: () => trackerFor("denied"),
      trackingRef,
      setTracking,
      setStatus,
    });
    expect(trackingRef.current).toBe(false);
    expect(setStatus).toHaveBeenLastCalledWith(
      "Location access denied — allow permission and try again.",
    );
  });

  it("reports unavailable tracking when there is no ride", async () => {
    const trackingRef = { current: false };
    const setTracking = vi.fn();
    const setStatus = vi.fn();
    await toggleRideTracking({
      getTracker: () => {
        throw new Error("No active ride");
      },
      trackingRef,
      setTracking,
      setStatus,
    });
    expect(setTracking).toHaveBeenCalledWith(false);
    expect(setStatus).toHaveBeenLastCalledWith(
      "Location tracking unavailable — join a ride and retry.",
    );
  });

  it("reports provider errors and keeps tracking off", async () => {
    const trackingRef = { current: false };
    const setTracking = vi.fn();
    const setStatus = vi.fn();
    await toggleRideTracking({
      getTracker: () => trackerFor("granted", new Error("GPS unavailable")),
      trackingRef,
      setTracking,
      setStatus,
    });
    expect(trackingRef.current).toBe(false);
    expect(setTracking).toHaveBeenCalledWith(false);
    expect(setStatus).toHaveBeenLastCalledWith(
      "Could not start location tracking — check permission and retry.",
    );
  });

  it("stops an active tracker and clears its state", async () => {
    const tracker = trackerFor("granted");
    const trackingRef = { current: false };
    const setTracking = vi.fn();
    const setStatus = vi.fn();
    const actions = { getTracker: () => tracker, trackingRef, setTracking, setStatus };
    await toggleRideTracking(actions);
    expect(trackingRef.current).toBe(true);
    await toggleRideTracking(actions);
    expect(trackingRef.current).toBe(false);
    expect(setStatus).toHaveBeenLastCalledWith("Location tracking stopped.");
  });
});
