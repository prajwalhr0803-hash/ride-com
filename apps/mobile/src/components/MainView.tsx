import { useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";
import { MapboxNavigationDriver } from "../navigation/mapboxDriver";
import { NavigationService, type CameraState, type Coordinate } from "../navigation/navigation";
import type { NavigationState, Route } from "../navigation/types";
import type { RoutePlan } from "../route/route";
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
  const [plannedRoute, setPlannedRoute] = useState<Route | null>(
    () => navigation?.getRoute() ?? null,
  );
  const [destination, setDestination] = useState<Coordinate | null>(null);
  const [focusedCoordinate, setFocusedCoordinate] = useState<Coordinate | null>(null);
  const [planPending, setPlanPending] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [navigationActive, setNavigationActive] = useState(
    () => navigation?.isNavigating() ?? false,
  );
  const [stopMode, setStopMode] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState("");

  useEffect(() => {
    if (!navigation) return;
    const unsubscribe = navigation.onRouteProgress(setNavigationState);
    const unsubscribeCamera = navigation.onCameraStateChange(setCameraState);
    return () => {
      unsubscribe(); unsubscribeCamera();
      if (navigation.getRoute()) navigation.stopNavigation();
    };
  }, [navigation]);
  useEffect(() => {
    if (!planPending || !destination || !position) return;
    setPlanPending(false);
    setPlanning(true);
    setNavigationMessage("");
    if (!navigation) {
      setPlanning(false);
      setNavigationMessage("Navigation is unavailable.");
      return;
    }
    void navigation
      .planRoute([position.lng, position.lat], destination)
      .then(setPlannedRoute)
      .catch((error: unknown) => {
        setNavigationMessage(errorMessage(error, "Could not plan this route."));
      })
      .finally(() => setPlanning(false));
  }, [destination, navigation, planPending, position]);

  const locate = () =>
    onLocate().catch((error: unknown) => {
      setNavigationMessage(errorMessage(error, "Could not get your location."));
      return false;
    });

  const selectDestination = (coordinate: Coordinate) => {
    if (navigation?.getRoute()) navigation.stopNavigation();
    setPlannedRoute(null);
    setDestination(coordinate);
    setPlanPending(true);
    setHasNavigated(false);
    setNavigationMessage(position ? "Planning route to destination…" : "Finding your location to plan the route…");
    if (!position) locate();
  };

  const startNavigation = () => {
    setNavigationMessage("");
    void navigation
      ?.startNavigation()
      .then(() => {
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
    navigation?.stopNavigation();
    setNavigationActive(false);
    setPlannedRoute(null);
    setDestination(null);
    setHasNavigated(false);
    setPlanPending(false);
    setNavigationMessage("");
  };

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
            focusedCoordinate={focusedCoordinate}
            stopMode={stopMode}
            onLocate={locate}
            onRecenter={() => navigation?.setCameraState("following")}
            onAlignNorth={() => navigation?.setCameraState("idle")}
            onAddStop={(coordinate) => {
              onAddStop({ lat: coordinate.lat, lng: coordinate.lng, type: "custom", label: "Stop" });
              setStopMode(false);
            }}
            onSearchResultPress={selectDestination}
          />
        </ErrorBoundary>

        <View style={[mainViewStyles.rideBanner, { top: 72 }]}>
          <Text style={mainViewStyles.rideBannerText}>Ride active · {members.length} rider{members.length !== 1 ? "s" : ""}</Text>
        </View>

        <RideMapChrome
          position={position}
          routePlan={route}
          queueCount={queueCount}
          actionStatus={actionStatus}
          packStatus={packStatus}
          error={error}
          accessToken={accessToken}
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
                ? { top: 64 }
                : { bottom: 258 + insets.bottom },
            ]}
          >
            <RideNavigationPanel
              state={navigationState}
              active={navigationActive}
              route={plannedRoute}
              planning={planning}
              hasNavigated={hasNavigated}
              onStart={startNavigation}
              onExit={exitNavigation}
              onEnd={clearRoute}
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
