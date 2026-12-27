import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Mapbox from "@rnmapbox/maps";

import type { QueuedPoint } from "../interfaces/offline";

interface RideMapProps {
  /** Mapbox public (pk) token. Empty renders coordinates as text instead of a map. */
  accessToken: string;
  /** Latest rider position, or null before the first fix. */
  position: QueuedPoint | null;
}

/** Mapbox map centred on the rider. Without a token: honest text fallback, never a fake map. */
export function RideMap({ accessToken, position }: RideMapProps) {
  useEffect(() => {
    if (accessToken) Mapbox.setAccessToken(accessToken);
  }, [accessToken]);

  if (!accessToken) {
    return (
      <View style={styles.fallback}>
        <Text style={styles.fallbackText}>
          {position
            ? `Mapbox token not configured. Last position: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`
            : "Mapbox token not configured. Waiting for the first position."}
        </Text>
      </View>
    );
  }

  const center: [number, number] = position
    ? [position.lng, position.lat]
    : [77.5946, 12.9716];

  return (
    <View style={styles.container}>
      <Mapbox.MapView style={styles.map}>
        <Mapbox.Camera centerCoordinate={center} zoomLevel={14} />
        {position && (
          <Mapbox.PointAnnotation
            id="rider"
            coordinate={[position.lng, position.lat]}
          >
            <View style={styles.marker} />
          </Mapbox.PointAnnotation>
        )}
      </Mapbox.MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  fallbackText: { color: "#d4d4d4", textAlign: "center" },
  marker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#3b82f6",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
});
