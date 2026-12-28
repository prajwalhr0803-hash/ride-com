import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ApiClient, type Session } from "./src/api/apiClient";
import { LoginView } from "./src/components/LoginView";
import { RideSetupView } from "./src/components/RideSetupView";
import { MainView } from "./src/components/MainView";
import type { QueuedPoint } from "./src/interfaces/offline";
import { emptyRoutePlan, type RoutePlan } from "./src/route/route";
import { downloadCorridorPack } from "./src/maps/offlinePacks";
import { corridorBounds } from "./src/utils/offlineCorridor";
import { QueueStore } from "./src/utils/offlineStore";
import { LocationTracker } from "./src/location/locationTracker";
import { expoLocationProvider } from "./src/location/expoLocationProvider";
import { useGoogleIdToken } from "./src/auth/useGoogleIdToken";
const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const FALLBACK_POINT = { lat: 12.9716, lng: 77.5946 };

type RouteStopInput = {
  lat: number;
  lng: number;
  type: string;
  label?: string;
};

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [rideId, setRideId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [latestPoint, setLatestPoint] = useState<QueuedPoint | null>(null);
  const [route, setRoute] = useState<RoutePlan>(emptyRoutePlan);
  const [actionStatus, setActionStatus] = useState("");
  const [packStatus, setPackStatus] = useState("");
  const [queueCount, setQueueCount] = useState(0);
  const trackerRef = useRef<LocationTracker | null>(null);
  const storeRef = useRef<QueueStore | null>(null);
  const apiRef = useRef<ApiClient>(new ApiClient(API_BASE_URL));
  const trackingRef = useRef(false);
  useEffect(() => () => trackerRef.current?.stop(), []);

  const getStore = (): QueueStore => {
    if (!storeRef.current) {
      storeRef.current = new QueueStore();
      storeRef.current.init();
    }
    return storeRef.current;
  };

  const getTracker = (): LocationTracker => {
    if (!trackerRef.current) {
      if (!session || !rideId) throw new Error("No active ride");
      const store = getStore();
      trackerRef.current = new LocationTracker(store, expoLocationProvider, rideId, session.user.id, {
        onFix: (point) => {
          setLatestPoint(point);
        },
      });
    }
    return trackerRef.current;
  };

  const handleLogin = async (idToken: string) => {
    setBusy(true);
    setError("");
    try {
      setSession(await apiRef.current.loginGoogle(idToken));
    } catch {
      setError("Login failed — check the token and API server.");
    } finally {
      setBusy(false);
    }
  };

  const google = useGoogleIdToken((idToken) => {
    void handleLogin(idToken);
  });

  const runRideAction = async (
    action: (token: string) => Promise<string>,
    failMessage: string,
  ) => {
    if (!session) return;
    setBusy(true);
    setError("");
    try {
      const id = await action(session.accessToken);
      setRideId(id);
    } catch {
      setError(failMessage);
    } finally {
      setBusy(false);
    }
  };

  const handleCreateRide = (joinCode: string) =>
    runRideAction(
      async (token) => (await apiRef.current.createRide(token, joinCode)).id,
      "Could not create ride — is the API server running?",
    );
  const handleJoinRide = (joinRideId: string) =>
    runRideAction(
      async (token) => {
        await apiRef.current.joinRide(token, joinRideId);
        return joinRideId;
      },
      "Could not join that ride — check the ride ID.",
    );

  const handleToggleTracking = async () => {
    const tracker = getTracker();
    if (trackingRef.current) { tracker.stop(); trackingRef.current = false; return; }
    const { status } = await tracker.start();
    trackingRef.current = status === "granted";
  };

  const handleAddStop = async (input: RouteStopInput) => {
    if (!session || !rideId) return;
    try {
      await apiRef.current.addStop(session.accessToken, rideId, input);
      setRoute((prev) => ({
        ...prev,
        stops: [...prev.stops, {
          id: `stop-${Date.now()}`,
          lat: input.lat,
          lng: input.lng,
          label: input.label ?? input.type,
          type: input.type,
          order: prev.stops.length,
        }],
      }));
    } catch {
      setError("Could not add stop.");
    }
  };

  // Auto-sync queued positions every 20s while tracking.
  useEffect(() => {
    if (!trackingRef.current) return;
    const iv = setInterval(async () => {
      if (!session || !rideId) return;
      const store = getStore();
      const points = store.all();
      if (points.length === 0) return;
      try {
        const count = points.length;
        await apiRef.current.syncPoints(session.accessToken, rideId, points);
        store.takeBatch(points.length);
        setQueueCount(count);
      } catch {
        // points stay queued for retry
      }
    }, 20_000);
    return () => clearInterval(iv);
  }, [trackingRef.current, session, rideId]);

  const handleSos = async () => {
    if (!latestPoint) return;
    try {
      await apiRef.current.triggerSos(session!.accessToken, rideId!, latestPoint);
      setActionStatus("SOS sent to your ride group.");
    } catch {
      setActionStatus("SOS failed — check connection and retry.");
    }
  };

  const handlePullover = async () => {
    if (!latestPoint) return;
    try {
      await apiRef.current.triggerPullover(session!.accessToken, rideId!, latestPoint);
      setActionStatus("Pullover sent to your ride group.");
    } catch {
      setActionStatus("Pullover failed — check connection and retry.");
    }
  };

  const handleDownloadOffline = async () => {
    const anchor = latestPoint ?? FALLBACK_POINT;
    try {
      setPackStatus("Downloading offline area…");
      await downloadCorridorPack("ride-corridor", corridorBounds([anchor]), MAPBOX_ACCESS_TOKEN, (p) => setPackStatus(`Downloading offline area… ${p}%`));
      setPackStatus("Offline area ready — map works without network in this area.");
    } catch {
      setPackStatus("Offline download unavailable (token or network).");
    }
  };

  if (!session) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <LoginView onGoogleLogin={() => void google.promptAsync()} googleReady={google.ready} busy={busy} error={error} />
      </View>
    );
  }
  if (!rideId) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" />
        <RideSetupView
          userName={session.user.name}
          onCreateRide={handleCreateRide}
          onJoinRide={handleJoinRide}
          busy={busy}
          error={error}
        />
      </View>
    );
  }
  return (
    <MainView
      accessToken={MAPBOX_ACCESS_TOKEN}
      position={latestPoint}
      route={route}
      tracking={trackingRef.current}
      onToggleTracking={handleToggleTracking}
      onSos={handleSos}
      onPullover={handlePullover}
      onDownloadOffline={handleDownloadOffline}
      onAddStop={handleAddStop}
      actionStatus={actionStatus}
      packStatus={packStatus}
      queueCount={queueCount}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0e1013" },
});
