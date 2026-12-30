import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import type { ComponentRef } from "react";
import Mapbox from "@rnmapbox/maps";
import {
  NAVIGATION_MAP_VIEW_IMPL,
  NavigationViewport,
} from "@rnmapbox/navigation";
import { colors, spacing } from "../design/styles";
import type { QueuedPoint } from "../interfaces/offline";
import type { CameraState, Coordinate } from "../navigation/navigation";
import type { Route } from "../navigation/types";
import type { RouteStop } from "../route/route";
import { stopStatusColor } from "../route/route";
import { Icon } from "./Icon";
import { rideMapStyles } from "./RideMap.styles";
interface RideMember {
  userId: string;
  name: string;
  lat: number;
  lng: number;
}
export interface RideMapProps {
  accessToken: string;
  position: QueuedPoint | null;
  members: RideMember[];
  route: Route | null;
  destination: Coordinate | null;
  navigationActive: boolean;
  cameraState: CameraState;
  navigationControlsTop?: number;
  focusedCoordinate: Coordinate | null;
  stops: RouteStop[];
  pinDropMode?: boolean;
  onRecenter: () => void;
  onAlignNorth: () => void;
  onAddStop: (input: { lat: number; lng: number; label?: string }) => void;
  onSearchResultPress: (coordinate: Coordinate) => void;
}
/** Full-bleed Mapbox map with member/stop markers. Route search lives in
 *  RouteSearchPanel (top overlay); long-press sets destination or drops
 *  a stop pin in pin-drop mode. */
export function RideMap({
  accessToken,
  position,
  members,
  route,
  destination,
  navigationActive,
  cameraState,
  navigationControlsTop = spacing[2] + 104,
  focusedCoordinate,
  pinDropMode = false,
  stops,
  onRecenter,
  onAlignNorth,
  onAddStop,
  onSearchResultPress,
}: RideMapProps) {
  const camera = useRef<ComponentRef<typeof Mapbox.Camera>>(null);
  const [waitingForPosition, setWaitingForPosition] = useState(false);

  const [deviceHeading, setDeviceHeading] = useState(0);
  const centerOnCoordinate = useCallback((coordinate: Coordinate, bearing?: number) => {
    camera.current?.setCamera({
      centerCoordinate: coordinate,
      zoomLevel: 15,
      ...(bearing !== undefined ? { bearing } : {}),
      animationDuration: 450,
    });
  }, []);
  const center: Coordinate = position ? [position.lng, position.lat] : [77.5946, 12.9716];
  useEffect(() => { if (accessToken) Mapbox.setAccessToken(accessToken); }, [accessToken]);
  useEffect(() => {
    if (!waitingForPosition || !position) return;
    centerOnCoordinate([position.lng, position.lat]);
    setWaitingForPosition(false);
  }, [centerOnCoordinate, position, waitingForPosition]);
  useEffect(() => {
    if (position?.headingDeg !== undefined && position.headingDeg >= 0) setDeviceHeading(position.headingDeg);
  }, [position]);
  useEffect(() => {
    if (cameraState === "following" && position && position.headingDeg !== undefined && position.headingDeg >= 0) {
      centerOnCoordinate([position.lng, position.lat], deviceHeading);
    }
  }, [cameraState, deviceHeading, position, centerOnCoordinate]);
  useEffect(() => {
    if (focusedCoordinate) centerOnCoordinate(focusedCoordinate);
  }, [centerOnCoordinate, focusedCoordinate]);
  if (!accessToken) {
    return (
      <View style={rideMapStyles.fallback}>
        <Text style={rideMapStyles.fallbackText}>
          {position
            ? `Mapbox token not configured. Last position: ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}`
            : "Mapbox token not configured. Waiting for the first position."}
        </Text>
      </View>
    );
  }
  const routeDestination =
    destination ?? route?.geometry.coordinates.at(-1) ?? null;
  return (
    <View style={rideMapStyles.root}>
      <Mapbox.MapView
        style={rideMapStyles.map}
        styleURL={Mapbox.StyleURL.Street}
        mapViewImpl={NAVIGATION_MAP_VIEW_IMPL}
        onLongPress={(feature) => {
          const [longitude, latitude] = feature.geometry.coordinates;
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
          if (pinDropMode) {
            onAddStop({ lat: latitude, lng: longitude, label: "Dropped pin" });
          } else {
            onSearchResultPress([longitude, latitude]);
          }
        }}
      >
        <Mapbox.Camera
          ref={camera}
          defaultSettings={{ centerCoordinate: center, zoomLevel: 14 }}
        />
        <NavigationViewport
          padding={{ top: navigationActive ? navigationControlsTop : 88, right: 24, bottom: 220, left: 24 }}
          routeLineStyle={{ color: colors.primary, casingColor: colors.primaryForeground, alternativeColor: colors.mutedForeground, traveledColor: colors.primary }}
        />
        {members.map((member) => (
          <Mapbox.PointAnnotation
            key={member.userId}
            id={`member-${member.userId}`}
            coordinate={[member.lng, member.lat]}
          >
            <View style={rideMapStyles.memberMarker}>
              <View style={rideMapStyles.memberCore} />
            </View>
          </Mapbox.PointAnnotation>
        ))}
        {stops.map((stop, index) => (
          <Mapbox.PointAnnotation
            key={stop.id}
            id={`stop-${stop.id}`}
            coordinate={[stop.lng, stop.lat]}
          >
            <View style={[rideMapStyles.stopMarker, { backgroundColor: stopStatusColor(stop) }]}>
              <Text style={rideMapStyles.stopLetter}>
                {stop.status === "done" ? "✓" : stop.priority === "urgent" ? "!" : String(index + 1)}
              </Text>
            </View>
          </Mapbox.PointAnnotation>
        ))}
        {position && (
          <Mapbox.PointAnnotation
            id="rider"
            coordinate={[position.lng, position.lat]}
          >
            <View style={rideMapStyles.riderMarker}>
              <View style={rideMapStyles.riderCore} />
            </View>
          </Mapbox.PointAnnotation>
        )}
        {routeDestination && (
          <Mapbox.PointAnnotation
            id="destination"
            coordinate={routeDestination}
          >
            <View style={rideMapStyles.destinationMarker} />
          </Mapbox.PointAnnotation>
        )}
      </Mapbox.MapView>
      {position && !navigationActive && (
        <Pressable
          testID="gps-recenter-button"
          accessibilityRole="button"
          accessibilityLabel="Recenter on my location"
          onPress={() => {
            centerOnCoordinate([position.lng, position.lat]);
            onRecenter();
          }}
          style={({ pressed }) => [
            rideMapStyles.recenterButton,
            pressed && { transform: [{ scale: 0.96 }] },
          ]}
        >
          <Icon name="Gps" size={22} color={colors.primary} />
        </Pressable>
      )}
      {navigationActive && route && (
        <View
          testID="navigation-camera-controls"
          style={[
            rideMapStyles.navigationCameraControls,
            { top: navigationControlsTop + 52 },
          ]}
        >
          <Pressable
            testID="direction-toggle-button"
            accessibilityRole="button"
            accessibilityLabel={
              cameraState === "following"
                ? "Follow device heading"
                : "Align map north"
            }
            onPress={() => {
              if (cameraState === "following") {
                onAlignNorth();
              } else {
                onRecenter();
              }
            }}
            style={rideMapStyles.directionToggleButton}
          >
            {cameraState === "following" ? (
              <>
                <Icon name="Crosshair" size={16} color={colors.foreground} />
                <Text style={rideMapStyles.directionText}>Follow</Text>
              </>
            ) : (
              <>
                <Icon name="ArrowUp" size={16} color={colors.foreground} />
                <Text style={rideMapStyles.directionText}>North</Text>
              </>
            )}
          </Pressable>
        </View>
      )}
    </View>
  );
}
