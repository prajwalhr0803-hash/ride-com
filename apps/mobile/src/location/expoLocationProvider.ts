import * as Location from "expo-location";

import type { LocationProvider } from "./locationTracker";

/** Adapts expo-location to the LocationTracker provider shape. */
export const expoLocationProvider: LocationProvider = {
  async requestForegroundPermissionsAsync() {
    const permission = await Location.requestForegroundPermissionsAsync();
    return { status: permission.status };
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
