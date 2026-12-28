/** App-level hook: all state and handlers for RideCom shell. */
import { useEffect, useRef, useState } from "react";
import { ApiClient, type Session } from "../api/apiClient";
import type { QueuedPoint } from "../interfaces/offline";
import { emptyRoutePlan, type RoutePlan } from "../route/route";
import { downloadCorridorPack } from "../maps/offlinePacks";
import { corridorBounds } from "../utils/offlineCorridor";
import { QueueStore } from "../utils/offlineStore";
import { LocationTracker } from "../location/locationTracker";
import { expoLocationProvider } from "../location/expoLocationProvider";
import { useGoogleIdToken } from "../auth/useGoogleIdToken";
import { locateRide, toggleRideTracking } from "../utils/rideLocationActions";
import { useLiveTracking } from "./useLiveTracking";
import { clearSession, getStoredSession, initSessionStore, saveSession, type StoredSession } from "../auth/sessionStore";

const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";
const FALLBACK_POINT = { lat: 12.9716, lng: 77.5946 };
type RouteStopInput = { lat: number; lng: number; type: string; label?: string };
interface RideMember { userId: string; name: string; lat: number; lng: number; }

export interface UseAppReturn {
  session: Session | null; persistedSession: StoredSession | null; rideId: string | null;
  busy: boolean; error: string; latestPoint: QueuedPoint | null; route: RoutePlan;
  actionStatus: string; packStatus: string; queueCount: number; tracking: boolean;
  promptAsync: ReturnType<typeof useGoogleIdToken>["promptAsync"]; ready: boolean;
  setPersistedSession: (val: StoredSession | null) => void;
  handleLogin: (idToken: string) => Promise<void>; handleLogout: () => void;
  handleCreateRide: (joinCode: string) => void; handleJoinRide: (joinCode: string) => void;
  startRideTracking: () => void; handleLocate: () => Promise<boolean>;
  handleAddStop: (input: RouteStopInput) => void; handleSos: () => void;
  handlePullover: () => void; handleDownloadOffline: () => void;
  members: RideMember[]; sosEvent: { userId: string; userName: string; lat: number; lng: number; triggeredAt: number } | null;
}

export function useApp(): UseAppReturn {
  const [session, setSession] = useState<Session | null>(null);
  const [persistedSession, setPersistedSession] = useState<StoredSession | null>(null);
  const [rideId, setRideId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [latestPoint, setLatestPoint] = useState<QueuedPoint | null>(null);
  const [route, setRoute] = useState<RoutePlan>(emptyRoutePlan);
  const [actionStatus, setActionStatus] = useState("");
  const [packStatus, setPackStatus] = useState("");
  const [queueCount, setQueueCount] = useState(0);
  const [tracking, setTracking] = useState(false);
  const { members, sosEvent } = useLiveTracking({ session, rideId, latestPoint });

  const trackerRef = useRef<LocationTracker | null>(null);
  const storeRef = useRef<QueueStore | null>(null);
  const apiRef = useRef(new ApiClient(API_BASE_URL));
  const trackingRef = useRef(false);
  useEffect(() => () => trackerRef.current?.stop(), []);
  useEffect(() => {
    initSessionStore();
    const stored = getStoredSession();
    if (stored) {
      setPersistedSession(stored);
      setSession({ accessToken: stored.accessToken, user: { id: stored.userId, name: stored.userName } });
    }
  }, []);
  const { promptAsync, ready } = useGoogleIdToken((idToken: string) => void handleLogin(idToken));
  const handleLogin = async (idToken: string) => {
    setBusy(true); setError("");
    try {
      const sess = await apiRef.current.loginGoogle(idToken);
      setSession(sess);
      const stored: StoredSession = { accessToken: sess.accessToken, userId: sess.user.id, userName: sess.user.name, email: null, pictureUrl: null, bloodGroup: null };
      saveSession(stored); setPersistedSession(stored);
    } catch { setError("Login failed — check the token and API server."); }
    finally { setBusy(false); }
  };
  const handleLogout = () => {
    trackerRef.current?.stop(); trackerRef.current = null; trackingRef.current = false;
    setTracking(false); clearSession(); setSession(null); setPersistedSession(null);
    setRideId(null); setRoute(emptyRoutePlan);
  };
  const runRideAction = async (action: (token: string) => Promise<string>, failMessage: string) => {
    if (!session) return;
    setBusy(true); setError("");
    try {
      const id = await action(session.accessToken); setRideId(id);
    } catch (error) {
      setError(error instanceof Error && error.message ? error.message : failMessage);
    } finally { setBusy(false); }
  };
  const handleCreateRide = (joinCode: string) =>
    runRideAction(async (token) => (await apiRef.current.createRide(token, joinCode)).id, "Could not create ride — is the API server running?");
  const handleJoinRide = (joinCode: string) =>
    runRideAction(async (token) => { await apiRef.current.joinByCode(token, joinCode); return joinCode; }, "Could not join that ride — check the invite code.");
  const startRideTracking = async () => {
    if (!session || !rideId) return;
    if (trackingRef.current) return;
    try {
      await toggleRideTracking({ getTracker, trackingRef, setTracking, setStatus: setActionStatus });
    } catch { setActionStatus("Tracking unavailable — check location permissions."); }
  };
  const handleLocate = (): Promise<boolean> =>
    locateRide({ rideId, userId: session?.user.id ?? null, getFix: () => expoLocationProvider.getCurrentPositionAsync(), setPoint: setLatestPoint, setStatus: setActionStatus });
  const getStore = (): QueueStore => { if (!storeRef.current) { storeRef.current = new QueueStore(); storeRef.current.init(); } return storeRef.current; };
  function getTracker(): LocationTracker {
    if (!trackerRef.current) {
      if (!session || !rideId) throw new Error("No active ride");
      const store = getStore();
      trackerRef.current = new LocationTracker(store, expoLocationProvider, rideId, session.user.id, { onFix: (point) => setLatestPoint(point) });
    }
    return trackerRef.current;
  }
  const handleAddStop = async (input: RouteStopInput) => {
    if (!session || !rideId) return;
    setActionStatus("Adding stop…");
    try {
      await apiRef.current.addStop(session.accessToken, rideId, input);
      setRoute((prev) => ({ ...prev, stops: [...prev.stops, { id: `stop-${Date.now()}`, lat: input.lat, lng: input.lng, label: input.label ?? input.type, type: input.type, order: prev.stops.length }] }));
      setActionStatus("Stop added.");
    } catch { setError("Could not add stop."); setActionStatus("Could not add stop — check connection and retry."); }
  };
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
        store.takeBatch(points.length); setQueueCount(count);
      } catch { /* points stay queued for retry */ }
    }, 20_000);
    return () => clearInterval(iv);
  }, [trackingRef.current, session, rideId]);
  const handleSos = async () => {
    if (!latestPoint) { setActionStatus("Waiting for a GPS fix before sending SOS."); return; }
    setActionStatus("Sending SOS…");
    try {
      await apiRef.current.triggerSos(session!.accessToken, rideId!, latestPoint);
      setActionStatus("SOS sent to your ride group.");
    } catch { setActionStatus("SOS failed — check connection and retry."); }
  };
  const handlePullover = async () => {
    if (!latestPoint) { setActionStatus("Waiting for a GPS fix before sending pull-over."); return; }
    setActionStatus("Sending pull-over…");
    try {
      await apiRef.current.triggerPullover(session!.accessToken, rideId!, latestPoint);
      setActionStatus("Pullover sent to your ride group.");
    } catch { setActionStatus("Pull-over failed — check your network and retry."); }
  };
  const handleDownloadOffline = async () => {
    const anchor = latestPoint ?? FALLBACK_POINT;
    try {
      setPackStatus("Downloading offline area…");
      await downloadCorridorPack("ride-corridor", corridorBounds([anchor]), MAPBOX_ACCESS_TOKEN, (p) => setPackStatus(`Downloading offline area… ${p}%`));
      setPackStatus("Offline area ready — map works without network in this area.");
    } catch { setPackStatus("Offline download unavailable (token or network)."); }
  };

  return {
    session, persistedSession, rideId, busy, error, latestPoint, route,
    actionStatus, packStatus, queueCount, tracking, promptAsync, ready,
    setPersistedSession,
    handleLogin, handleLogout, handleCreateRide, handleJoinRide,
    startRideTracking, handleLocate, handleAddStop, handleSos, handlePullover,
    handleDownloadOffline, members, sosEvent,
  };
}
