import { describe, expect, it } from "vitest";
import type { LocationFix } from "../location/locationTracker";
import { locationPoint } from "./locationPoint";

describe("locationPoint", () => {
  it("maps a GPS fix to the queued-point contract", () => {
    const fix: LocationFix = {
      coords: {
        latitude: 12.9716,
        longitude: 77.5946,
        speed: null,
        heading: null,
        accuracy: 5,
      },
      timestamp: 1000,
    };

    expect(locationPoint(fix, "ride-1", "user-1", -1)).toEqual({
      rideId: "ride-1",
      userId: "user-1",
      recordedAt: 1000,
      seq: -1,
      lat: 12.9716,
      lng: 77.5946,
      speedMs: 0,
      headingDeg: 0,
      accuracyM: 5,
      batteryPct: -1,
    });
  });

  it("keeps an explicitly supplied battery percentage", () => {
    const fix: LocationFix = {
      coords: { latitude: 0, longitude: 0, accuracy: 10 },
      timestamp: 0,
    };
    expect(locationPoint(fix, "ride-1", "user-1", 0, 76).batteryPct).toBe(76);
  });
});
