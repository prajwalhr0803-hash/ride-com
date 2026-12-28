import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { RideMap } from "./src/components/RideMap";
import type { QueuedPoint } from "./src/interfaces/offline";
import { downloadCorridorPack } from "./src/maps/offlinePacks";
import { corridorBounds } from "./src/utils/offlineCorridor";
import { QueueStore } from "./src/utils/offlineStore";
import { LocationTracker } from "./src/location/locationTracker";
import { expoLocationProvider } from "./src/location/expoLocationProvider";

const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

/** Fallback area (Bengaluru) until the first GPS fix exists. */
const FALLBACK_POINT = { lat: 12.9716, lng: 77.5946 };

// shortcut: placeholder ids until login/ride screens land; replace with session user + active ride id when they do.
const LOCAL_RIDE_ID = "local-ride";
const LOCAL_USER_ID = "local-user";

/** RideCom shell: live map, offline-area download, queue status. Phase 1 wiring target. */
export default function App() {
  const [latestPoint, setLatestPoint] = useState<QueuedPoint | null>(null);
  const [queueCount, setQueueCount] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [packStatus, setPackStatus] = useState("");
  const trackerRef = useRef<LocationTracker | null>(null);

  useEffect(() => {
    return () => trackerRef.current?.stop();
  }, []);

  const getTracker = (): LocationTracker => {
    if (!trackerRef.current) {
      const store = new QueueStore();
      store.init();
      const tracker = new LocationTracker(
        store,
        expoLocationProvider,
        LOCAL_RIDE_ID,
        LOCAL_USER_ID,
        {
          onFix: (point) => {
            setLatestPoint(point);
            setQueueCount(tracker.queuedCount());
          },
        },
      );
      trackerRef.current = tracker;
    }
    return trackerRef.current;
  };

  const handleToggleTracking = async () => {
    const tracker = getTracker();
    if (tracking) {
      tracker.stop();
      setTracking(false);
      return;
    }
    const { status } = await tracker.start();
    setTracking(status === "granted");
    setQueueCount(tracker.queuedCount());
  };

  const handleDownloadOffline = async () => {
    const anchor = latestPoint ?? FALLBACK_POINT;
    try {
      setPackStatus("Downloading offline area…");
      await downloadCorridorPack(
        "ride-corridor",
        corridorBounds([anchor]),
        MAPBOX_ACCESS_TOKEN,
        (percentage) => setPackStatus(`Downloading offline area… ${percentage}%`),
      );
      setPackStatus("Offline area ready — map works without network in this area.");
    } catch {
      setPackStatus("Offline download unavailable (token or network).");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>RideCom</Text>
      <RideMap accessToken={MAPBOX_ACCESS_TOKEN} position={latestPoint} />
      <TouchableOpacity style={styles.button} onPress={handleToggleTracking}>
        <Text style={styles.buttonText}>
          {tracking ? "Stop tracking" : "Start tracking"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={handleDownloadOffline}>
        <Text style={styles.buttonText}>Download offline area</Text>
      </TouchableOpacity>
      {!!packStatus && <Text style={styles.status}>{packStatus}</Text>}
      {latestPoint && (
        <Text style={styles.status}>
          {`Latest fix: ${latestPoint.lat.toFixed(5)}, ${latestPoint.lng.toFixed(5)} (±${Math.round(latestPoint.accuracyM)} m)`}
        </Text>
      )}
      <Text style={styles.status}>
        {queueCount === 0
          ? "No queued positions. Fixes recorded offline will sync on reconnect."
          : `${queueCount} position(s) queued for sync.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a0a", padding: 16, gap: 12 },
  title: { color: "#fafafa", fontSize: 24, fontWeight: "600" },
  status: { color: "#a3a3a3", fontSize: 14 },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
