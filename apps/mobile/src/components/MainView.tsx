import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Mapbox from "@rnmapbox/maps";
import { StopListPanel } from "./StopListPanel";
import { ActionButtons } from "./ActionButtons";
import type { QueuedPoint } from "../interfaces/offline";
import { routeWaypoints, type RoutePlan } from "../route/route";

interface MainViewProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: RoutePlan;
  tracking: boolean;
  onToggleTracking: () => void;
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  actionStatus?: string;
  packStatus?: string;
  queueCount?: number;
}

export function MainView({
  accessToken,
  position,
  route,
  tracking,
  onToggleTracking,
  onSos,
  onPullover,
  onDownloadOffline,
  onAddStop,
  actionStatus = "",
  packStatus = "",
  queueCount = 0,
}: MainViewProps) {
  useEffect(() => {
    if (accessToken) Mapbox.setAccessToken(accessToken);
  }, [accessToken]);

  const waypoints = routeWaypoints(route);
  const center: [number, number] = position
    ? [position.lng, position.lat]
    : [77.5946, 12.9716];

  return (
    <View style={styles.root}>
      <Mapbox.MapView style={styles.map}>
        <Mapbox.Camera centerCoordinate={center} zoomLevel={14} />
        {position && (
          <Mapbox.PointAnnotation id="rider" coordinate={[position.lng, position.lat]}>
            <View style={styles.riderMarker} />
          </Mapbox.PointAnnotation>
        )}
        {route.start && (
          <Mapbox.PointAnnotation id="start" coordinate={[route.start.lng, route.start.lat]}>
            <View style={styles.startMarker} />
          </Mapbox.PointAnnotation>
        )}
        {route.end && (
          <Mapbox.PointAnnotation id="end" coordinate={[route.end.lng, route.end.lat]}>
            <View style={styles.endMarker} />
          </Mapbox.PointAnnotation>
        )}
        {route.stops.map((stop) => (
          <Mapbox.PointAnnotation
            key={stop.id}
            id={`stop-${stop.id}`}
            coordinate={[stop.lng, stop.lat]}
          >
            <View style={styles.stopMarker} />
          </Mapbox.PointAnnotation>
        ))}
      </Mapbox.MapView>

      <View style={styles.header}>
        <Text style={styles.headerTitle}>RideCom</Text>
      </View>

      <ActionButtons
        tracking={tracking}
        onToggleTracking={onToggleTracking}
        onSos={onSos}
        onPullover={onPullover}
        onDownloadOffline={onDownloadOffline}
      />

      {packStatus && <Text style={styles.status}>{packStatus}</Text>}
      {actionStatus && <Text style={styles.status}>{actionStatus}</Text>}
      {position && (
        <Text style={styles.status}>
          {`Latest fix: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} (±${Math.round(position.accuracyM)} m)`}
        </Text>
      )}
      <Text style={styles.status}>
        {queueCount === 0 ? "No queued positions. Fixes recorded offline will sync on reconnect." : `${queueCount} position(s) queued for sync.`}
      </Text>

      <StopListPanel
        stops={waypoints}
        latestFix={position}
        onAddStop={onAddStop}
        onSelectStop={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0e1013" },
  map: { ...StyleSheet.absoluteFill },
  riderMarker: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#7d8cff",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  startMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#7d8cff",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  endMarker: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#ff7a59",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  stopMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#a6adb5",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    padding: 16,
    alignItems: "center",
    zIndex: 10,
  },
  headerTitle: {
    color: "#f4f5f7",
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: -0.02,
  },
  status: {
    color: "#a6adb5",
    fontSize: 13,
    marginHorizontal: 16,
    marginTop: 4,
  },
});

export { routeWaypoints } from "../route/route";
