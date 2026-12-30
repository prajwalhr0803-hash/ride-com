import { useCallback, useEffect, useMemo, useState } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../design/styles";
import type { Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";
import { MapboxNavigationDriver } from "../navigation/mapboxDriver";
import { NavigationService, type CameraState } from "../navigation/navigation";
import type { NavigationState } from "../navigation/types";
import { MAX_INTERMEDIATE_STOPS, type RoutePlan, type StopPriority } from "../route/route";
import { useNavigationRoute } from "../app/useNavigationRoute";
import { useStopFlow } from "../app/useStopFlow";
import { ActionButtons } from "./ActionButtons";
import { ErrorBoundary } from "./ErrorBoundary";
import { RideMap } from "./RideMap";
import { RideMapChrome } from "./RideMapChrome";
import { RouteSearchPanel } from "./RouteSearchPanel";
import { RideNavigationPanel } from "./RideNavigationPanel";
import { SOSToast } from "./SOSToast";
import { SpotifyMusicCard } from "./SpotifyMusicCard";
import { mainViewStyles } from "./MainView.styles";
import { useLiveTracking } from "../app/useLiveTracking";
import type { SpotifyConnectionState, SpotifyPlayerState } from "../interfaces/spotify";
interface MainViewProps {
  accessToken: string;
  position: QueuedPoint | null;
  route: RoutePlan;
  onLocate: () => Promise<boolean>;
  onSos: () => void; onPullover: () => void; onDownloadOffline: () => void;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string; placeId?: string; address?: string; customer?: string; due?: string; priority?: StopPriority }) => void;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onUpdateStop: (id: string, patch: { label: string; due?: string; priority: StopPriority }) => void;
  onDeleteStop: (id: string) => void;
  onMediaPlayPause: () => void; onMediaNext: () => void; onMediaPrevious: () => void;
  actionStatus?: string;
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
  onSpotifyToggleHidden: () => void; onSpotifyConnect: () => void; onSpotifyRetry: () => void;
  onSpotifyOpenSpotify: () => void; onSpotifyOpenStore: () => void;
  spotifyTrackInfoAccessGranted?: boolean; onSpotifyShowTrackInfoAccess?: () => void;
  onShareJamLink: () => void;
}
export function MainView({
  accessToken,
  position,
  route,
  onLocate,
  onSos, onPullover, onDownloadOffline, onAddStop,
  onMoveStop, onUpdateStop, onDeleteStop, onMediaPlayPause, onMediaNext, onMediaPrevious,
  actionStatus = "", packStatus = "", error = "", queueCount = 0,
  navigationService, session, rideId, latestPoint, sosEvent,
  spotifyConnectionState, spotifyPlayerState, spotifyErrorMessage, spotifyIsHidden,
  onSpotifyToggleHidden, onSpotifyConnect, onSpotifyRetry, onSpotifyOpenSpotify, onSpotifyOpenStore,
  spotifyTrackInfoAccessGranted = true, onSpotifyShowTrackInfoAccess,
  onShareJamLink,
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
  const [navigationMessage, setNavigationMessage] = useState("");
  const [hasNavigated, setHasNavigated] = useState(false);
  const riderCount = members.length + (position ? 1 : 0);
  const manualStops = [...route.stops].sort((a, b) => a.order - b.order);
  const atStopLimit = manualStops.length >= MAX_INTERMEDIATE_STOPS;
  const locate = useCallback(() => onLocate().catch((error: unknown) => { setNavigationMessage(errorMessage(error, "Could not get your location.")); return false; }), [onLocate]);
  const {
    route: plannedRoute,
    suggestion,
    timeSavedSeconds,
    destination,
    selectDestination,
    planning,
    acceptSuggestion,
    rejectSuggestion,
    clearRoute,
  } = useNavigationRoute({
    navigation,
    position,
    locate,
    onMessage: setNavigationMessage,
  });
  const stopFlow = useStopFlow({
    route,
    origin: position ? { lat: position.lat, lng: position.lng } : null,
    onAddStop,
    onSelectDestination: (coordinate) => { selectDestination(coordinate); setNavigationActive(false); },
  });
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
    void navigation?.startNavigation()
      .then(() => { setNavigationActive(true); setHasNavigated(true); })
      .catch((error: unknown) => { setNavigationMessage(errorMessage(error, "Could not start navigation.")); });
  };
  const exitNavigation = () => { navigation?.exitNavigation(); setNavigationActive(false); setNavigationMessage("Navigation exited. Route kept for resume."); };
  const navigationControlsTop = spacing[2] + 240 + spacing[2];
  const spotifyCardHeight = navigationActive ? 56 : 96;
  const bottomStackHeight = spotifyCardHeight + spacing[3] + 110 + insets.bottom;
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
            onSearchResultPress={(coordinate) => {
              selectDestination(coordinate);
              setNavigationActive(false);
            }}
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
        {!navigationActive && (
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
              onDestinationSelect={(coordinate, label) => {
                setDestinationLabel(label);
                selectDestination(coordinate);
                setNavigationActive(false);
              }}
              onClearDestination={() => { setDestinationLabel(null); clearRoute(); }}
              onDropPinRequest={stopFlow.onDropPinRequest}
              onMoveStop={onMoveStop}
              onUpdateStop={onUpdateStop}
              onDeleteStop={onDeleteStop}
              onStartNavigation={stopFlow.onStartNavigationToNextStop}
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
        {(navigationActive || plannedRoute || planning) && (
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
            />
          </View>
        )}
        <View style={[mainViewStyles.bottomStack, { bottom: insets.bottom }]}>
          <SpotifyMusicCard
            navigationActive={navigationActive}
            isHidden={spotifyIsHidden}
            onToggleHidden={onSpotifyToggleHidden}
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
          <ActionButtons
            onSos={onSos} onPullover={onPullover} onDownloadOffline={onDownloadOffline}
            onMediaPlayPause={onMediaPlayPause} onMediaNext={onMediaNext} onMediaPrevious={onMediaPrevious}
            onShareJamLink={onShareJamLink}
          />
        </View>
      </View>
    </View>
  );
}
const errorMessage = (error: unknown, fallback: string): string => error instanceof Error ? error.message : fallback;
