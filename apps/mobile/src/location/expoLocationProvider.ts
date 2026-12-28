import * as Location from "expo-location";

import type { LocationFix, LocationProvider } from "./locationTracker";

/** Adapts expo-location to the LocationTracker provider shape. */
export const expoLocationProvider: LocationProvider & {
  getCurrentPositionAsync(): Promise<LocationFix>;
} = {
  async requestForegroundPermissionsAsync() {
    const permission = await Location.requestForegroundPermissionsAsync();
    return { status: permission.status };
  },
  async getCurrentPositionAsync(): Promise<LocationFix> {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") {
      throw new Error("Location permission is required to show your position.");
    }
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      coords: {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        speed: location.coords.speed,
        heading: location.coords.heading,
        accuracy: location.coords.accuracy ?? 0,
      },
      timestamp: location.timestamp,
    };
  },
  async watchPositionAsync(options, callback) {
    const subscription = await Location.watchPositionAsync(
      options as Location.LocationOptions,
      (location) =>
        callback({
          coords: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            speed: location.coords.speed,
            heading: location.coords.heading,
            accuracy: location.coords.accuracy ?? 0,
          },
          timestamp: location.timestamp,
        }),
    );
    return { subscription };
  },
};
