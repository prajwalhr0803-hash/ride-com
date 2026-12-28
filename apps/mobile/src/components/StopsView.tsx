import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

/** One stop shown in the list. */
export interface StopViewItem {
  id: string;
  type: string;
  lat: number;
  lng: number;
  addedBy: string;
  createdAt: number;
}

/** Latest GPS fix used as the location for a new stop. */
export interface LatestFix {
  lat: number;
  lng: number;
}

/** Props for the stops overlay. */
interface StopsViewProps {
  stops: StopViewItem[];
  latestFix: LatestFix | null;
  onAddStop: (input: { lat: number; lng: number; type: string }) => void;
  onClose: () => void;
  busy?: boolean;
  error?: string;
}

/** Stops overlay: list existing stops and add a new one from the latest fix. */
export function StopsView({
  stops,
  latestFix,
  onAddStop,
  onClose,
  busy,
  error,
}: StopsViewProps) {
  const [type, setType] = useState("fuel");

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Stops</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.listTitle}>Stops ({stops.length})</Text>
      {stops.length === 0 ? (
        <Text style={styles.empty}>
          No stops yet. Start tracking, then add one below.
        </Text>
      ) : (
        stops.map((stop) => (
          <View key={stop.id} style={styles.stopRow}>
            <Text style={styles.stopType}>{stop.type}</Text>
            <Text style={styles.stopCoords}>
              {`${stop.lat.toFixed(4)}, ${stop.lng.toFixed(4)}`}
            </Text>
            <Text style={styles.stopBy}>{`added by ${stop.addedBy}`}</Text>
          </View>
        ))
      )}
      <Text style={styles.addTitle}>Add a stop</Text>
      <TextInput
        style={styles.input}
        value={type}
        onChangeText={setType}
        placeholder="fuel / food / rest"
        placeholderTextColor="#737373"
        autoCapitalize="none"
      />
      <TouchableOpacity
        style={[styles.button, (busy || !latestFix) && styles.buttonDisabled]}
        disabled={busy || !latestFix}
        onPress={() => {
          if (!latestFix) return;
          onAddStop({ lat: latestFix.lat, lng: latestFix.lng, type });
        }}
      >
        <Text style={styles.buttonText}>{busy ? "Adding…" : "Add stop"}</Text>
      </TouchableOpacity>
      {!latestFix && <Text style={styles.error}>Start tracking to get a GPS fix first.</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#171717",
    padding: 16,
    gap: 10,
    zIndex: 10,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: "#fafafa", fontSize: 20, fontWeight: "600" },
  closeButton: { padding: 4 },
  closeText: { color: "#a3a3a3", fontSize: 20 },
  listTitle: { color: "#a3a3a3", fontSize: 14 },
  empty: { color: "#737373", fontSize: 14 },
  stopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  stopType: { color: "#fafafa", fontSize: 14, fontWeight: "600" },
  stopCoords: { color: "#737373", fontSize: 13 },
  stopBy: { color: "#737373", fontSize: 12 },
  addTitle: { color: "#a3a3a3", fontSize: 14 },
  input: {
    backgroundColor: "#0a0a0a",
    color: "#fafafa",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#2563eb",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    minHeight: 44,
    opacity: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
  error: { color: "#f87171", fontSize: 14 },
});
