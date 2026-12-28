import { useCallback, useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../design/styles";
import type { Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";
import { MapboxNavigationDriver } from "../navigation/mapboxDriver";
import { NavigationService, type CameraState, type Coordinate } from "../navigation/navigation";
import type { NavigationState } from "../navigation/types";
import type { RoutePlan } from "../route/route";
import { useNavigationRoute } from "../app/useNavigationRoute";
import { ActionButtons } from "./ActionButtons";
import { ErrorBoundary } from "./ErrorBoundary";
import { RideMap } from "./RideMap";
import { RideMapChrome } from "./RideMapChrome";
import { RideNavigationPanel } from "./RideNavigationPanel";
import { SOSToast } from "./SOSToast";
import { mainViewStyles } from "./MainView.styles";
import { useLiveTracking } from "../app/useLiveTracking";

interface MainViewProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: RoutePlan;
  onLocate: () => Promise<boolean>;
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  actionStatus?: string;
  packStatus?: string;
  error?: string;
  queueCount?: number;
  navigationService?: NavigationService;
  session: Session | null;
  rideId: string | null;
  latestPoint: QueuedPoint | null;
  sosEvent: {
    userId: string;
    userName: string;
    lat: number;
    lng: number;
    triggeredAt: number;
  } | null;
}
/** Full-bleed ride map with destination search, member markers and route preview. */
export function MainView({
  accessToken,
  position,
  route,
  onLocate,
  onSos,
  onPullover,
  onDownloadOffline,
  onAddStop,
  actionStatus = "",
  packStatus = "",
  error = "",
  queueCount = 0,
  navigationService,
  session,
  rideId,
  latestPoint,
  sosEvent,
}: MainViewProps) {
  const insets = useSafeAreaInsets();
  const { members } = useLiveTracking({ session, rideId, latestPoint });
  const navigation = useMemo(() => {
    if (navigationService) return navigationService;
    try { return new NavigationService(new MapboxNavigationDriver(accessToken)); }
    catch { return null; }
  }, [accessToken, navigationService]);
  const [navigationState, setNavigationState] = useState<NavigationState>(
    () => navigation?.getState() ?? { status: "idle", currentLegIndex: 0, currentStepIndex: 0, distanceToNextTurnMeters: 0, distanceRemainingMeters: 0, durationRemainingSeconds: 0 },
  );
  const [cameraState, setCameraState] = useState<CameraState>("overview");
  const [navigationPanelHeight, setNavigationPanelHeight] = useState(0);
  const [focusedCoordinate, setFocusedCoordinate] = useState<Coordinate | null>(null);
  const [navigationActive, setNavigationActive] = useState(
    () => navigation?.isNavigating() ?? false,
  );
  const [stopMode, setStopMode] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState("");
  const locate = useCallback(
    () => onLocate().catch((error: unknown) => {
      setNavigationMessage(errorMessage(error, "Could not get your location."));
      return false;
    }),
    [onLocate],
  );
  const {
    route: plannedRoute,
    suggestion: suggestedRoute,
    timeSavedSeconds,
    destination,
    planning,
    selectDestination,
    acceptSuggestion,
    rejectSuggestion,
    clearRoute: clearPlannedRoute,
  } = useNavigationRoute({ navigation, position, locate, onMessage: setNavigationMessage });

  useEffect(() => {
    if (!navigation) return;
    const unsubscribe = navigation.onRouteProgress(setNavigationState);
    const unsubscribeCamera = navigation.onCameraStateChange(setCameraState);
    return () => {
      unsubscribe(); unsubscribeCamera();
      if (navigation.getRoute()) navigation.stopNavigation();
    };
  }, [navigation]);
  const startNavigation = () => {
    setNavigationMessage("");
    void navigation
      ?.startNavigation()
      .then(() => {
        setNavigationPanelHeight(0);
        setNavigationActive(true);
        setHasNavigated(true);
      })
      .catch((error: unknown) => {
        setNavigationMessage(errorMessage(error, "Could not start navigation."));
      });
  };

  const exitNavigation = () => {
    navigation?.exitNavigation();
    setNavigationActive(false);
    setNavigationMessage("Navigation exited. Route kept for resume.");
  };

  const clearRoute = () => {
    clearPlannedRoute();
    setNavigationActive(false);
    setHasNavigated(false);
  };
  const navigationControlsTop =
    spacing[2] + (navigationPanelHeight || 240) + spacing[2];

  return (
    <View style={mainViewStyles.root}>
      <View
        testID="main-view-system-bar-area"
        style={[mainViewStyles.systemBarArea, { height: insets.top }]}
      />
      <View testID="main-view-content" style={mainViewStyles.content}>
        {sosEvent && (
          <SOSToast sosEvent={sosEvent} onDismiss={() => undefined} />
        )}
        <ErrorBoundary fallback="Map view unavailable on this device.">
          <RideMap
            accessToken={accessToken}
            position={position}
            members={members}
            route={plannedRoute}
            destination={destination}
            navigationActive={navigationActive}
            cameraState={cameraState}
            navigationControlsTop={navigationControlsTop}
            focusedCoordinate={focusedCoordinate}
            stopMode={stopMode}
            onLocate={locate}
            onRecenter={() => navigation?.setCameraState("following")}
            onAlignNorth={() => navigation?.setCameraState("idle")}
            onAddStop={(coordinate) => {
              onAddStop({ lat: coordinate.lat, lng: coordinate.lng, type: "custom", label: "Stop" });
              setStopMode(false);
            }}
            onSearchResultPress={(coordinate) => {
              selectDestination(coordinate);
              setNavigationActive(false);
              setHasNavigated(false);
            }}
          />
        </ErrorBoundary>

        {!navigationActive && (
          <View style={[mainViewStyles.rideBanner, { top: 72 }]}>
            <Text style={mainViewStyles.rideBannerText}>
              Ride active · {members.length} rider{members.length !== 1 ? "s" : ""}
            </Text>
          </View>
        )}

        <RideMapChrome
          position={position}
          routePlan={route}
          queueCount={queueCount}
          actionStatus={actionStatus}
          packStatus={packStatus}
          error={error}
          accessToken={accessToken}
          navigationActive={navigationActive}
          navigationControlsTop={navigationControlsTop}
          onAddStop={onAddStop}
          onSelectStop={(stop) => setFocusedCoordinate([stop.lng, stop.lat])}
          onToggleStopMode={() => setStopMode((prev) => !prev)}
          stopMode={stopMode}
        />

        {(navigationActive || plannedRoute || planning) && (
          <View
            style={[
              navigationActive ? mainViewStyles.guidance : mainViewStyles.routePanel,
              navigationActive
                ? null
                : { bottom: 258 + insets.bottom },
            ]}
            onLayout={(event) => setNavigationPanelHeight(event.nativeEvent.layout.height)}
          >
            <RideNavigationPanel
              state={navigationState}
              active={navigationActive}
              route={plannedRoute}
              suggestedRoute={suggestedRoute}
              timeSavedSeconds={timeSavedSeconds}
              riderCount={members.length}
              planning={planning}
              hasNavigated={hasNavigated}
              onStart={startNavigation}
              onExit={exitNavigation}
              onEnd={clearRoute}
              onAcceptSuggestion={acceptSuggestion}
              onRejectSuggestion={rejectSuggestion}
            />
          </View>
        )}

        {navigationMessage && (
          <Text style={[mainViewStyles.navigationMessage, { bottom: 220 + insets.bottom }]}>
            {navigationMessage}
          </Text>
        )}
        <ActionButtons
          onSos={onSos}
          onPullover={onPullover}
          onDownloadOffline={onDownloadOffline}
        />
      </View>
    </View>
  );
}
function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
