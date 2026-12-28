import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ApiClient, type Session } from "./src/api/apiClient";
import { LoginView } from "./src/components/LoginView";
import { RideMap } from "./src/components/RideMap";
import { RideSetupView } from "./src/components/RideSetupView";
import { SosButton } from "./src/components/SosButton";
import { StopsView, type StopViewItem } from "./src/components/StopsView";
import type { QueuedPoint } from "./src/interfaces/offline";
import { downloadCorridorPack } from "./src/maps/offlinePacks";
import { corridorBounds } from "./src/utils/offlineCorridor";
import { QueueStore } from "./src/utils/offlineStore";
import { LocationTracker } from "./src/location/locationTracker";
import { expoLocationProvider } from "./src/location/expoLocationProvider";
import { useGoogleIdToken } from "./src/auth/useGoogleIdToken";
const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? "";
/** Fallback area (Bengaluru) until the first GPS fix exists. */
const FALLBACK_POINT = { lat: 12.9716, lng: 77.5946 };
/** RideCom shell: login → ride setup → map, GPS tracking, sync, pullover. Session is in-memory only (shortcut, persist later). */
export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [rideId, setRideId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [latestPoint, setLatestPoint] = useState<QueuedPoint | null>(null);
  const [queueCount, setQueueCount] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [packStatus, setPackStatus] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const [showStops, setShowStops] = useState(false);
  const [stops, setStops] = useState<StopViewItem[]>([]);
  const trackerRef = useRef<LocationTracker | null>(null);
  const storeRef = useRef<QueueStore | null>(null);
  const apiRef = useRef<ApiClient>(new ApiClient(API_BASE_URL));
  useEffect(() => () => trackerRef.current?.stop(), []);
  useEffect(() => { if (showStops) void handleLoadStops(); }, [showStops]);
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
      const tracker = new LocationTracker(store, expoLocationProvider, rideId, session.user.id, {
        onFix: (point) => {
          setLatestPoint(point);
          setQueueCount(tracker.queuedCount());
        },
      });
      trackerRef.current = tracker;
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
  const google = useGoogleIdToken(GOOGLE_CLIENT_ID, (idToken) => {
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
      setRideId(await action(session.accessToken));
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
    if (tracking) { tracker.stop(); setTracking(false); return; }
    const { status } = await tracker.start();
    setTracking(status === "granted");
    setQueueCount(tracker.queuedCount());
  };
  const handleSync = async () => {
    if (!session || !rideId) return;
    const store = getStore();
    const points = store.all();
    if (points.length === 0) {
      setActionStatus("Nothing to sync yet.");
      return;
    }
    try {
      const { stored } = await apiRef.current.syncPoints(session.accessToken, rideId, points);
      store.takeBatch(points.length);
      setQueueCount(store.count());
      setActionStatus(`Synced ${stored} position(s) to the server.`);
    } catch {
      setActionStatus("Sync failed — points stay queued for retry.");
    }
  };
  const handleLoadStops = async () => {
    if (!session || !rideId) return;
    try { setStops(await apiRef.current.listStops(session.accessToken, rideId)); } catch { setError("Could not load stops."); }
  };
  const handleAddStop = async (input: { lat: number; lng: number; type: string }) => {
    if (!session || !rideId) return;
    try { await apiRef.current.addStop(session.accessToken, rideId, input); await handleLoadStops(); }
    catch { setError("Could not add stop."); }
  };
  const sendRideEvent = async (
    send: (token: string, ride: string, fix: QueuedPoint) => Promise<unknown>, okMessage: string, failMessage: string,
  ) => {
    if (!session || !rideId) return;
    if (!latestPoint) {
      setActionStatus("Start tracking to get a GPS fix first.");
      return;
    }
    try {
      await send(session.accessToken, rideId, latestPoint);
      setActionStatus(okMessage);
    } catch {
      setActionStatus(failMessage);
    }
  };
  const toFix = (fix: QueuedPoint) => ({
    lat: fix.lat, lng: fix.lng, speedMs: fix.speedMs,
    headingDeg: fix.headingDeg, accuracyM: fix.accuracyM,
  });
  const handlePullover = () =>
    sendRideEvent(
      (token, ride, fix) => apiRef.current.triggerPullover(token, ride, toFix(fix)),
      "Pullover sent to your ride group.",
      "Pullover failed — check connection and retry.",
    );
  const handleSos = () =>
    sendRideEvent(
      (token, ride, fix) => apiRef.current.triggerSos(token, ride, toFix(fix)),
      "SOS sent to your ride group.",
      "SOS failed — check connection and retry.",
    );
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
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>RideCom</Text>
      <RideMap accessToken={MAPBOX_ACCESS_TOKEN} position={latestPoint} />
      <TouchableOpacity style={styles.button} onPress={handleToggleTracking}>
        <Text style={styles.buttonText}>{tracking ? "Stop tracking" : "Start tracking"}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={handleSync}>
        <Text style={styles.buttonText}>Sync queued positions</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.pulloverButton} onPress={handlePullover}>
        <Text style={styles.buttonText}>Pull over</Text>
      </TouchableOpacity>
      <SosButton onSos={() => void handleSos()} />
      <TouchableOpacity style={styles.button} onPress={handleDownloadOffline}>
        <Text style={styles.buttonText}>Download offline area</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={() => setShowStops(true)}>
        <Text style={styles.buttonText}>Stops</Text>
      </TouchableOpacity>
      {!!packStatus && <Text style={styles.status}>{packStatus}</Text>}
      {!!actionStatus && <Text style={styles.status}>{actionStatus}</Text>}
      {latestPoint && (
        <Text style={styles.status}>{`Latest fix: ${latestPoint.lat.toFixed(5)}, ${latestPoint.lng.toFixed(5)} (±${Math.round(latestPoint.accuracyM)} m)`}</Text>
      )}
      <Text style={styles.status}>
        {queueCount === 0 ? "No queued positions. Fixes recorded offline will sync on reconnect." : `${queueCount} position(s) queued for sync.`}
      </Text>
      {showStops && (
        <StopsView
          stops={stops}
          latestFix={latestPoint}
          onAddStop={handleAddStop}
          onClose={() => setShowStops(false)}
          error={error}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#0a0a0a" },
  container: { flex: 1, backgroundColor: "#0a0a0a", padding: 16, gap: 12 },
  title: { color: "#fafafa", fontSize: 24, fontWeight: "600" },
  status: { color: "#a3a3a3", fontSize: 14 },
  button: { backgroundColor: "#2563eb", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  pulloverButton: { backgroundColor: "#b45309", borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
