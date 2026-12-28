import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ComponentRef } from "react";
import Mapbox from "@rnmapbox/maps";
import {
  NAVIGATION_MAP_VIEW_IMPL,
  NavigationViewport,
} from "@rnmapbox/navigation";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radii, spacing } from "../design/styles";
import type { QueuedPoint } from "../interfaces/offline";
import type { Coordinate } from "../navigation/navigation";
import type { Route } from "../navigation/types";
import { Icon } from "./Icon";

interface RideMapProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: Route | null;
  destination: Coordinate | null;
  navigationActive: boolean;
  selectingDestination: boolean;
  focusedCoordinate: Coordinate | null;
  onLocate: () => Promise<boolean>;
  onRecenter: () => void;
  onSelectDestination: (destination: Coordinate) => void;
}

/** Full-bleed Mapbox map with rider recenter and route-selection controls. */
export function RideMap({
  accessToken,
  position,
  route,
  destination,
  navigationActive,
  selectingDestination,
  focusedCoordinate,
  onLocate,
  onRecenter,
  onSelectDestination,
}: RideMapProps) {
  const insets = useSafeAreaInsets();
  const camera = useRef<ComponentRef<typeof Mapbox.Camera>>(null);
  const [waitingForPosition, setWaitingForPosition] = useState(false);
  const centerOnCoordinate = useCallback((coordinate: Coordinate) => {
    camera.current?.setCamera({
      centerCoordinate: coordinate,
      zoomLevel: 15,
      animationDuration: 450,
    });
  }, []);
  const center: Coordinate = position ? [position.lng, position.lat] : [77.5946, 12.9716];

  useEffect(() => {
    if (accessToken) Mapbox.setAccessToken(accessToken);
  }, [accessToken]);

  useEffect(() => {
    if (!waitingForPosition || !position) return;
    centerOnCoordinate([position.lng, position.lat]);
    setWaitingForPosition(false);
  }, [centerOnCoordinate, position, waitingForPosition]);

  useEffect(() => {
    if (focusedCoordinate) centerOnCoordinate(focusedCoordinate);
  }, [centerOnCoordinate, focusedCoordinate]);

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

  const routeDestination =
    destination ?? route?.geometry.coordinates.at(-1) ?? null;

  const recenter = () => {
    if (navigationActive && route) {
      onRecenter();
      return;
    }
    if (position) {
      centerOnCoordinate([position.lng, position.lat]);
      return;
    }
    setWaitingForPosition(true);
    void onLocate().then((found) => {
      if (!found) setWaitingForPosition(false);
    });
  };

  return (
    <View style={styles.root}>
      <Mapbox.MapView
        style={styles.map}
        styleURL={Mapbox.StyleURL.Dark}
        mapViewImpl={route ? NAVIGATION_MAP_VIEW_IMPL : undefined}
        onLongPress={(feature) => {
          if (selectingDestination && !navigationActive) {
            const [longitude, latitude] = feature.geometry.coordinates;
            onSelectDestination([longitude, latitude]);
          }
        }}
      >
        <Mapbox.Camera
          ref={camera}
          defaultSettings={{ centerCoordinate: center, zoomLevel: 14 }}
        />
        {route && (
          <NavigationViewport
            padding={{ top: insets.top + 88, right: 24, bottom: 220, left: 24 }}
            routeLineStyle={{
              color: colors.primary,
              casingColor: colors.primaryForeground,
              alternativeColor: colors.mutedForeground,
            }}
          />
        )}
        {position && (
          <Mapbox.PointAnnotation
            id="rider"
            coordinate={[position.lng, position.lat]}
          >
            <View style={styles.riderMarker}>
              <View style={styles.riderCore} />
            </View>
          </Mapbox.PointAnnotation>
        )}
        {routeDestination && (
          <Mapbox.PointAnnotation
            id="destination"
            coordinate={routeDestination}
          >
            <View style={styles.destinationMarker} />
          </Mapbox.PointAnnotation>
        )}
      </Mapbox.MapView>

      <Pressable
        testID="recenter-button"
        accessibilityRole="button"
        accessibilityLabel={
          waitingForPosition ? "Waiting for GPS location" : "Show my location"
        }
        accessibilityState={{ busy: waitingForPosition }}
        onPress={recenter}
        style={[styles.recenterButton, { top: insets.top + spacing[4] }]}
      >
        <Icon name="Crosshair" size={22} color={colors.foreground} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  map: { ...StyleSheet.absoluteFill },
  fallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[4],
    backgroundColor: colors.background,
  },
  fallbackText: {
    color: colors.mutedForeground,
    textAlign: "center",
    lineHeight: 20,
  },
  riderMarker: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.foreground,
  },
  riderCore: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.primaryForeground,
  },
  destinationMarker: {
    width: 18,
    height: 18,
    borderRadius: radii.full,
    backgroundColor: colors.destructive,
    borderWidth: 3,
    borderColor: colors.foreground,
  },
  recenterButton: {
    position: "absolute",
    right: spacing[4],
    width: 52,
    height: 52,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.3)",
  },
});
