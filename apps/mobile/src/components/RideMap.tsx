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
import { Icon } from "./Icon";
import { DestinationSearch } from "./DestinationSearch";
import { rideMapStyles } from "./RideMap.styles";

interface RideMember {
  userId: string;
  name: string;
  lat: number;
  lng: number;
}

interface RideMapProps {
  accessToken: string;
  position: QueuedPoint | null;
  members: RideMember[];
  route: Route | null;
  destination: Coordinate | null;
  navigationActive: boolean;
  cameraState: CameraState;
  navigationControlsTop?: number;
  focusedCoordinate: Coordinate | null;
  stopMode: boolean;
  onLocate: () => Promise<boolean>;
  onRecenter: () => void;
  onAlignNorth: () => void;
  onAddStop: (input: { lat: number; lng: number }) => void;
  onSearchResultPress: (coordinate: Coordinate) => void;
}

/** Full-bleed Mapbox map with destination search, member markers and route preview. */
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
  stopMode,
  onLocate,
  onRecenter,
  onAlignNorth,
  onAddStop,
  onSearchResultPress,
}: RideMapProps) {
  const camera = useRef<ComponentRef<typeof Mapbox.Camera>>(null);
  const [waitingForPosition, setWaitingForPosition] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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

  const recenter = () => {
    if (position) {
      centerOnCoordinate([position.lng, position.lat]);
      return;
    }
    setWaitingForPosition(true);
    void onLocate().then((found) => {
      if (!found) setWaitingForPosition(false);
    });
  };

  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
  };

  return (
    <View style={rideMapStyles.root}>
      {!navigationActive && (
        <DestinationSearch
          accessToken={accessToken}
          query={searchQuery}
          onQueryChange={handleSearchChange}
          onResultPress={onSearchResultPress}
          onClose={() => setSearchQuery("")}
        />
      )}

      <Mapbox.MapView
        style={rideMapStyles.map}
        styleURL={Mapbox.StyleURL.Street}
        mapViewImpl={NAVIGATION_MAP_VIEW_IMPL}
        onLongPress={(feature) => {
          const [longitude, latitude] = feature.geometry.coordinates;
          if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
          if (stopMode) {
            onAddStop({ lat: latitude, lng: longitude });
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
          padding={{
            top: navigationActive ? navigationControlsTop : 88,
            right: 24,
            bottom: 220,
            left: 24,
          }}
          routeLineStyle={{
            color: colors.primary,
            casingColor: colors.primaryForeground,
            alternativeColor: colors.mutedForeground,
            traveledColor: colors.primary,
          }}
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

      {navigationActive && route && (
        <View
          testID="navigation-camera-controls"
          style={[
            rideMapStyles.navigationCameraControls,
            { top: navigationControlsTop + 52 },
          ]}
        >
          <Pressable
            testID="align-north-button"
            accessibilityRole="button"
            accessibilityLabel="Align map north"
            onPress={() => {
              onAlignNorth();
              camera.current?.setCamera({
                centerCoordinate: center,
                heading: 0,
                pitch: 0,
                animationDuration: 450,
              });
            }}
            style={rideMapStyles.navigationCameraButton}
          >
            <Icon name="ArrowUp" size={22} color={colors.foreground} />
          </Pressable>
          {cameraState !== "following" && (
            <Pressable
              testID="recenter-button"
              accessibilityRole="button"
              accessibilityLabel="Follow my direction"
              onPress={onRecenter}
              style={rideMapStyles.navigationCameraButton}
            >
              <Icon name="Crosshair" size={22} color={colors.foreground} />
            </Pressable>
          )}
        </View>
      )}
      {!navigationActive && (
        <Pressable
          testID="recenter-button"
          accessibilityRole="button"
          accessibilityLabel={
            waitingForPosition ? "Waiting for GPS location" : "Show my location"
          }
          accessibilityState={{ busy: waitingForPosition }}
          onPress={recenter}
          style={[rideMapStyles.recenterButton, { top: spacing[2] + 104 }]}
        >
          <Icon name="Crosshair" size={20} color={colors.foreground} />
        </Pressable>
      )}
    </View>
  );
}
