import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import type { QueuedPoint } from "../interfaces/offline";
import { MapboxNavigationDriver } from "../navigation/mapboxDriver";
import { NavigationService, type Coordinate } from "../navigation/navigation";
import type { NavigationState, Route } from "../navigation/types";
import type { RoutePlan } from "../route/route";
import { ActionButtons } from "./ActionButtons";
import { ErrorBoundary } from "./ErrorBoundary";
import { RideMap } from "./RideMap";
import { RideMapChrome } from "./RideMapChrome";
import { RideNavigationPanel } from "./RideNavigationPanel";

interface MainViewProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: RoutePlan;
  tracking: boolean;
  onLocate: () => Promise<boolean>;
  onToggleTracking: () => void;
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  actionStatus?: string;
  packStatus?: string;
  error?: string;
  queueCount?: number;
  navigationService?: NavigationService;
}

/** Full-bleed ride map with an explicit route-preview and guidance lifecycle. */
export function MainView({
  accessToken,
  position,
  route,
  tracking,
  onLocate,
  onToggleTracking,
  onSos,
  onPullover,
  onDownloadOffline,
  onAddStop,
  actionStatus = "",
  packStatus = "",
  error = "",
  queueCount = 0,
  navigationService,
}: MainViewProps) {
  const insets = useSafeAreaInsets();
  const navigation = useMemo(() => {
    if (navigationService) return navigationService;
    try {
      return new NavigationService(new MapboxNavigationDriver(accessToken));
    } catch {
      return null;
    }
  }, [accessToken, navigationService]);
  const [navigationState, setNavigationState] = useState<NavigationState>(
    () => navigation?.getState() ?? { status: "idle", currentLegIndex: 0, currentStepIndex: 0, distanceToNextTurnMeters: 0, distanceRemainingMeters: 0, durationRemainingSeconds: 0 },
  );
  const [plannedRoute, setPlannedRoute] = useState<Route | null>(
    () => navigation?.getRoute() ?? null,
  );
  const [destination, setDestination] = useState<Coordinate | null>(null);
  const [focusedCoordinate, setFocusedCoordinate] = useState<Coordinate | null>(
    null,
  );
  const [selectingDestination, setSelectingDestination] = useState(false);
  const [planPending, setPlanPending] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [navigationActive, setNavigationActive] = useState(
    () => navigation?.isNavigating() ?? false,
  );
  const [hasNavigated, setHasNavigated] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState("");

  useEffect(() => {
    if (!navigation) return;
    const unsubscribe = navigation.onRouteProgress(setNavigationState);
    return () => {
      unsubscribe();
      if (navigation.getRoute()) navigation.stopNavigation();
    };
  }, [navigation]);

  useEffect(() => {
    if (!planPending || !destination || !position) return;
    setPlanPending(false);
    setPlanning(true);
    setNavigationMessage("");
    void navigation
      ?.planRoute([position.lng, position.lat], destination)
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
    setSelectingDestination(false);
    setPlanPending(true);
    setHasNavigated(false);
    setNavigationMessage(position ? "" : "Finding your location to plan the route…");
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
  };

  const clearRoute = () => {
    navigation?.stopNavigation();
    setNavigationActive(false);
    setPlannedRoute(null);
    setDestination(null);
    setHasNavigated(false);
  };

  return (
    <View style={styles.root}>
      <ErrorBoundary fallback="Map view unavailable on this device.">
        <RideMap
          accessToken={accessToken}
          position={position}
          route={plannedRoute}
          destination={destination}
          navigationActive={navigationActive}
          selectingDestination={selectingDestination}
          focusedCoordinate={focusedCoordinate}
          onLocate={locate}
          onRecenter={() => navigation?.setCameraState("following")}
          onSelectDestination={selectDestination}
        />
      </ErrorBoundary>

      <RideMapChrome
        position={position}
        route={route}
        queueCount={queueCount}
        actionStatus={actionStatus}
        packStatus={packStatus}
        error={error}
        onAddStop={onAddStop}
        onSelectStop={(stop) =>
          setFocusedCoordinate([stop.lng, stop.lat])
        }
      />

      <View
        style={[
          navigationActive ? styles.guidance : styles.routePanel,
          navigationActive
            ? { top: insets.top + 64 }
            : { bottom: 258 + insets.bottom },
        ]}
      >
        <RideNavigationPanel
          state={navigationState}
          active={navigationActive}
          route={plannedRoute}
          selectingDestination={selectingDestination}
          planning={planning}
          hasNavigated={hasNavigated}
          onStart={startNavigation}
          onExit={exitNavigation}
          onEnd={clearRoute}
          onPlan={() => setSelectingDestination(true)}
          onCancelSelection={() => setSelectingDestination(false)}
        />
      </View>

      {navigationMessage && (
        <Text style={[styles.navigationMessage, { bottom: 220 + insets.bottom }]}>
          {navigationMessage}
        </Text>
      )}
      <ActionButtons
        tracking={tracking}
        onToggleTracking={onToggleTracking}
        onSos={onSos}
        onPullover={onPullover}
        onDownloadOffline={onDownloadOffline}
      />
    </View>
  );
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  guidance: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
  },
  routePanel: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
  },
  navigationMessage: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    color: colors.foreground,
    backgroundColor: colors.card,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radii.md,
    overflow: "hidden",
    fontSize: fontSizes.xs,
  },
});

export { routeWaypoints } from "../route/route";
