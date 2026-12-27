import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { RideMap } from "./src/components/RideMap";
import type { QueuedPoint } from "./src/interfaces/offline";
import { downloadCorridorPack } from "./src/maps/offlinePacks";
import { corridorBounds } from "./src/utils/offlineCorridor";

const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

/** Fallback area (Bengaluru) until the first GPS fix exists. */
const FALLBACK_POINT = { lat: 12.9716, lng: 77.5946 };

/** RideCom shell: live map, offline-area download, queue status. Phase 1 wiring target. */
export default function App() {
  const [queue] = useState<QueuedPoint[]>([]);
  const [packStatus, setPackStatus] = useState("");

  const handleDownloadOffline = async () => {
    const anchor = queue.at(-1) ?? FALLBACK_POINT;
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
      <RideMap accessToken={MAPBOX_ACCESS_TOKEN} position={queue.at(-1) ?? null} />
      <TouchableOpacity style={styles.button} onPress={handleDownloadOffline}>
        <Text style={styles.buttonText}>Download offline area</Text>
      </TouchableOpacity>
      {!!packStatus && <Text style={styles.status}>{packStatus}</Text>}
      <Text style={styles.status}>
        {queue.length === 0
          ? "No queued positions. Fixes recorded offline will sync on reconnect."
          : `${queue.length} position(s) queued for sync.`}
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
