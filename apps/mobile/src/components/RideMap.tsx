import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
import { stopColor } from "../route/route";
import { Icon } from "./Icon";
import { DestinationSearch } from "./DestinationSearch";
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
  stopMode: boolean;
  onRecenter: () => void;
  onAlignNorth: () => void;
  onAddStop: (input: { lat: number; lng: number; label?: string }) => void;
  onSearchResultPress: (coordinate: Coordinate) => void;
  onToggleStopMode?: () => void;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  hideSearch?: boolean;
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
  stops,
  onRecenter,
  onAlignNorth,
  onAddStop,
  onSearchResultPress,
  onToggleStopMode,
  searchQuery: controlledQuery,
  onSearchQueryChange,
  hideSearch = false,
}: RideMapProps) {
  const camera = useRef<ComponentRef<typeof Mapbox.Camera>>(null);
  const insets = useSafeAreaInsets();
  const [waitingForPosition, setWaitingForPosition] = useState(false);
  const [internalQuery, setInternalQuery] = useState("");
  const searchQuery = controlledQuery ?? internalQuery;
  const setSearchQuery = onSearchQueryChange ?? setInternalQuery;
  const [stopName, setStopName] = useState("");
  const [deviceHeading, setDeviceHeading] = useState(0);
  const [toastMessage, setToastMessage] = useState(""); const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<NodeJS.Timeout | null>(null);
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
  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(message); setToastVisible(true);
    toastTimer.current = setTimeout(() => { setToastVisible(false); setTimeout(() => setToastMessage(""), 300); toastTimer.current = null; }, 3500);
  };
  const handleToggleStopMode = () => { if (!stopMode) showToast("Stop mode — search & tap a place to add it"); onToggleStopMode?.(); };
  const handleSearchChange = (text: string) => setSearchQuery(text);
  return (
    <View style={rideMapStyles.root}>
      {!hideSearch && (
        <DestinationSearch
          accessToken={accessToken}
          query={searchQuery}
          onQueryChange={handleSearchChange}
          onResultPress={onSearchResultPress}
          onAddStop={stopMode ? (coordinate: Coordinate, label: string) => onAddStop({ lat: coordinate[1], lng: coordinate[0], label }) : undefined}
          stopMode={stopMode}
          onToggleStopMode={handleToggleStopMode}
          stopName={stopName}
          onStopNameChange={setStopName}
          onClose={() => { setSearchQuery(""); setStopName(""); }}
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
            onAddStop({ lat: latitude, lng: longitude, label: stopName.trim() || "Stop" });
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
        {stops.map((stop) => (
          <Mapbox.PointAnnotation
            key={stop.id}
            id={`stop-${stop.id}`}
            coordinate={[stop.lng, stop.lat]}
          >
            <View style={[rideMapStyles.stopMarker, { backgroundColor: stopColor(stop.type) }]}>
              <Text style={rideMapStyles.stopLetter}>{stop.letter ?? String.fromCharCode(65 + stop.order)}</Text>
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
      {toastMessage && (
        <View style={[rideMapStyles.toast, { bottom: 70 + insets.bottom, opacity: toastVisible ? 1 : 0 }]}>
          <Text style={rideMapStyles.toastText}>{toastMessage}</Text>
        </View>
      )}
    </View>
  );
}
