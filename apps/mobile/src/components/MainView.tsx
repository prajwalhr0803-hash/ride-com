import { useCallback, useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../design/styles";
import type { Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";
import { MapboxNavigationDriver } from "../navigation/mapboxDriver";
import { NavigationService, type CameraState } from "../navigation/navigation";
import type { NavigationState } from "../navigation/types";
import { MAX_INTERMEDIATE_STOPS, type RoutePlan, type StopPriority, type StopStatus } from "../route/route";
import type { ToastKind } from "../interfaces/actionStatus";
import { useNavigationRoute } from "../app/useNavigationRoute";
import { useStopFlow } from "../app/useStopFlow";
import { useSequentialStops } from "../app/useSequentialStops";
import { StopArrivalPanel } from "./StopArrivalPanel";
import { ErrorBoundary } from "./ErrorBoundary";
import { RideMap } from "./RideMap";
import { RideMapChrome } from "./RideMapChrome";
import { RouteSearchPanel } from "./RouteSearchPanel";
import { RideNavigationPanel } from "./RideNavigationPanel";
import { SOSToast } from "./SOSToast";
import { SpotifyMusicCard } from "./SpotifyMusicCard";
import { SafetyActions } from "./SafetyActions";
import { mainViewStyles } from "./MainView.styles";
import { useLiveTracking } from "../app/useLiveTracking";
import type { SpotifyConnectionState, SpotifyPlayerState } from "../interfaces/spotify";
interface MainViewProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: RoutePlan;
  onLocate: () => Promise<boolean>;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string; placeId?: string; address?: string; customer?: string; due?: string; priority?: StopPriority }) => void;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onUpdateStop: (id: string, patch: { label: string; due?: string; priority: StopPriority }) => void;
  onDeleteStop: (id: string) => void;
  onSetStopStatus: (id: string, status: StopStatus) => void;
  onSos: () => void; onPullover: () => void; onCopyViewerLink: () => void;
  onMediaPlayPause: () => void; onMediaNext: () => void; onMediaPrevious: () => void;
  actionStatus?: string;
  actionStatusKind?: ToastKind;
  packStatus?: string;
  error?: string;
  queueCount?: number;
  navigationService?: NavigationService;
  session: Session | null;
  rideId: string | null;
  latestPoint: QueuedPoint | null;
  sosEvent: { userId: string; userName: string; lat: number; lng: number; triggeredAt: number } | null;
  spotifyConnectionState: SpotifyConnectionState; spotifyPlayerState: SpotifyPlayerState | null;
  spotifyErrorMessage: string; spotifyIsHidden: boolean;
onSpotifyConnect: () => void; onSpotifyRetry: () => void;
  onSpotifyOpenSpotify: () => void; onSpotifyOpenStore: () => void;
  spotifyTrackInfoAccessGranted?: boolean; onSpotifyShowTrackInfoAccess?: () => void;
}
export function MainView({
  accessToken,
  position,
  route,
  onLocate,
  onAddStop,
  onMoveStop, onUpdateStop, onDeleteStop, onSetStopStatus, onSos, onPullover, onCopyViewerLink, onMediaPlayPause, onMediaNext, onMediaPrevious,
  actionStatus = "", packStatus = "", error = "", queueCount = 0,
  navigationService, session, rideId, latestPoint, sosEvent,
  spotifyConnectionState, spotifyPlayerState, spotifyErrorMessage, spotifyIsHidden,
  onSpotifyConnect, onSpotifyRetry, onSpotifyOpenSpotify, onSpotifyOpenStore,
  spotifyTrackInfoAccessGranted = true, onSpotifyShowTrackInfoAccess,
}: MainViewProps) {
  const insets = useSafeAreaInsets();
  const { members } = useLiveTracking({ session, rideId, latestPoint });
  const navigation = useMemo(() => {
    if (navigationService) return navigationService;
    try { return new NavigationService(new MapboxNavigationDriver(accessToken)); }
    catch { return null; }
  }, [accessToken, navigationService]);
  const [navigationState, setNavigationState] = useState<NavigationState>(() => navigation?.getState() ?? { status: "idle", currentLegIndex: 0, currentStepIndex: 0, distanceToNextTurnMeters: 0, distanceRemainingMeters: 0, durationRemainingSeconds: 0 });
  const [cameraState, setCameraState] = useState<CameraState>("overview");
  const [navigationActive, setNavigationActive] = useState(() => navigation?.isNavigating() ?? false);
  const [destinationLabel, setDestinationLabel] = useState<string | null>(null);
  const [panelCollapseKey, setPanelCollapseKey] = useState(0);
  const [pendingAutoStart, setPendingAutoStart] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState("");
  const [hasNavigated, setHasNavigated] = useState(false);
  const riderCount = members.length + (position ? 1 : 0);
  const manualStops = [...route.stops].sort((a, b) => a.order - b.order);
  const atStopLimit = manualStops.length >= MAX_INTERMEDIATE_STOPS;
  const locate = useCallback(() => onLocate().catch((error: unknown) => { setNavigationMessage(errorMessage(error, "Could not get your location.")); return false; }), [onLocate]);
  const {
    route: plannedRoute, suggestion, timeSavedSeconds, destination, selectDestination,
    planning, acceptSuggestion, rejectSuggestion, clearRoute,
  } = useNavigationRoute({ navigation, position, locate, onMessage: setNavigationMessage });
  const stopFlow = useStopFlow({ route, origin: position ? { lat: position.lat, lng: position.lng } : null, onAddStop });
  const sequential = useSequentialStops({
    stops: route.stops, previewStops: stopFlow.previewStops,
    position: position ? { lat: position.lat, lng: position.lng } : null,
    onSetStopStatus, onClearRoute: clearRoute, onNavigationActiveChange: setNavigationActive,
    onSelectDestination: (coordinate) => { selectDestination(coordinate); setNavigationActive(false); },
  });
  useEffect(() => {
    if (!navigation) return;
    const unsubscribe = navigation.onRouteProgress(setNavigationState);
    const unsubscribeCamera = navigation.onCameraStateChange(setCameraState);
    return () => { unsubscribe(); unsubscribeCamera(); if (navigation.getRoute()) navigation.stopNavigation(); };
  }, [navigation]);
  const startNavigation = () => {
    void navigation?.startNavigation()
      .then(() => { setNavigationActive(true); setHasNavigated(true); })
      .catch((error: unknown) => setNavigationMessage(errorMessage(error, "Could not start navigation.")));
  };
  const exitNavigation = () => { navigation?.exitNavigation(); setNavigationActive(false); setNavigationMessage("Navigation exited. Route kept for resume."); };
  // Stop-to-stop legs auto-start guidance as soon as planning finishes
  // (Google Maps behavior) instead of leaving a second Start tap.
  const beginSequentialLeg = (leg: () => void) => { setPendingAutoStart(true); setPanelCollapseKey((v) => v + 1); leg(); };
  useEffect(() => {
    if (!pendingAutoStart) return;
    const timeout = setTimeout(() => setPendingAutoStart(false), 20_000);
    if (plannedRoute && !planning) {
      setPendingAutoStart(false);
      startNavigation();
    }
    return () => clearTimeout(timeout);
  }, [pendingAutoStart, plannedRoute, planning]);
  const navigationControlsTop = spacing[2] + 240 + spacing[2];
  const bottomStackHeight = 88 + spacing[3] + 84 + spacing[2] + insets.bottom;
  return (
    <View style={mainViewStyles.root}>
      <View testID="main-view-system-bar-area" style={[mainViewStyles.systemBarArea, { height: insets.top }]} />
      <View testID="main-view-content" style={mainViewStyles.content}>
        {sosEvent && <SOSToast sosEvent={sosEvent} onDismiss={() => undefined} />}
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
            focusedCoordinate={null}
            pinDropMode={stopFlow.pinDropMode}
            stops={manualStops}
            onRecenter={() => navigation?.setCameraState("following")}
            onAlignNorth={() => navigation?.setCameraState("idle")}
            onAddStop={(coordinate) => {
              if (atStopLimit) { setNavigationMessage("Stop limit reached — max 8 intermediate stops."); return; }
              stopFlow.onPinDropped(coordinate.lat, coordinate.lng);
            }}
            onSearchResultPress={(coordinate) => { selectDestination(coordinate); setNavigationActive(false); }}
          />
        </ErrorBoundary>
        {navigationMessage && (
          <View style={[mainViewStyles.rideBanner, { top: insets.top + spacing[2] }]}>
            <Text style={mainViewStyles.rideBannerText}>{navigationMessage}</Text>
          </View>
        )}
        {stopFlow.pinDropMode && (
          <View style={[mainViewStyles.rideBanner, { top: insets.top + 72 }]}>
            <Text style={mainViewStyles.rideBannerText}>Tap the map to drop your stop pin</Text>
          </View>
        )}
        {!navigationActive && !sequential.arrivedStop && (
          <View style={[mainViewStyles.routePanelWrap, { top: insets.top + spacing[2] }]}>
            <RouteSearchPanel
              accessToken={accessToken}
              position={position ? { lat: position.lat, lng: position.lng } : null}
              stops={manualStops}
              previewStops={stopFlow.previewStops}
              orderMode={stopFlow.orderMode}
              onOrderModeChange={stopFlow.onOrderModeChange}
              recentSearches={stopFlow.recentSearches}
              destinationLabel={destinationLabel}
              onAddStopCandidate={stopFlow.onAddStopCandidate}
              onDestinationSelect={(coordinate, label) => { setDestinationLabel(label); selectDestination(coordinate); setNavigationActive(false); }}
              onClearDestination={() => { setDestinationLabel(null); clearRoute(); }}
              onDropPinRequest={stopFlow.onDropPinRequest}
              onMoveStop={onMoveStop}
              onUpdateStop={onUpdateStop}
              onDeleteStop={onDeleteStop}
              onStartNavigation={() => beginSequentialLeg(sequential.startNavigation)}
              collapseKey={panelCollapseKey}
            />
          </View>
        )}
        <RideMapChrome
          position={position}
          queueCount={queueCount}
          actionStatus={actionStatus}
          packStatus={packStatus}
          error={error}
        />
        {sequential.arrivedStop && (
          <View style={[mainViewStyles.navigationPanel, { bottom: bottomStackHeight + spacing[3] }]}>
            <StopArrivalPanel
              stopLabel={sequential.arrivedStop.label}
              positionLabel={`Stop ${sequential.arrivedIndex + 1} of ${sequential.totalStops}`}
              nextStopLabel={sequential.nextStop?.label ?? null}
              onProceedToNextStop={() => beginSequentialLeg(sequential.proceedToNextStop)}
              onEndNavigation={sequential.endNavigation}
            />
          </View>
        )}
        {!sequential.arrivedStop && (navigationActive || plannedRoute || planning) && (
          <View style={[mainViewStyles.navigationPanel, { bottom: bottomStackHeight + spacing[3] }]}>
            <RideNavigationPanel
              state={navigationState}
              active={navigationActive}
              route={plannedRoute}
              suggestedRoute={suggestion}
              timeSavedSeconds={timeSavedSeconds}
              riderCount={riderCount}
              planning={planning}
              hasNavigated={hasNavigated}
              loading={planning}
              onStart={startNavigation}
              onExit={exitNavigation}
              onEnd={() => { clearRoute(); setNavigationActive(false); }}
              onAcceptSuggestion={acceptSuggestion}
              onRejectSuggestion={rejectSuggestion}
              onArrived={sequential.activeStop ? sequential.markArrived : undefined}
            />
          </View>
        )}
        <View style={[mainViewStyles.bottomStack, { bottom: insets.bottom }]}>
          <SafetyActions onSos={onSos} onPullover={onPullover} onInviteViewer={onCopyViewerLink} />
          <SpotifyMusicCard
            navigationActive={navigationActive}
            isHidden={spotifyIsHidden}
            onConnect={onSpotifyConnect}
            onRetry={onSpotifyRetry}
            onOpenSpotify={onSpotifyOpenSpotify}
            onOpenStore={onSpotifyOpenStore}
            onMediaPlayPause={onMediaPlayPause} onMediaNext={onMediaNext} onMediaPrevious={onMediaPrevious}
            playerState={spotifyPlayerState}
            trackInfoAccessGranted={spotifyTrackInfoAccessGranted}
            onShowTrackInfoAccess={onSpotifyShowTrackInfoAccess}
            connectionState={spotifyConnectionState}
            errorMessage={spotifyErrorMessage}
            compact={navigationActive}
          />
        </View>
      </View>
    </View>
  );
}
const errorMessage = (error: unknown, fallback: string): string => error instanceof Error ? error.message : fallback;
