import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { RideMap } from "./src/components/RideMap";
import type { QueuedPoint } from "./src/interfaces/offline";

const MAPBOX_ACCESS_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";

/** RideCom shell: live map area plus offline queue status. Phase 1 wiring target. */
export default function App() {
  const [queue] = useState<QueuedPoint[]>([]);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>RideCom</Text>
      <RideMap accessToken={MAPBOX_ACCESS_TOKEN} position={queue.at(-1) ?? null} />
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
});
