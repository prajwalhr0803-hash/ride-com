import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";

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
        placeholderTextColor={colors.mutedForeground}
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
    backgroundColor: colors.background,
    padding: spacing[4],
    gap: spacing[3],
    zIndex: 10,
  },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  headerTitle: { color: colors.foreground, fontSize: fontSizes.xl, fontWeight: "600" },
  closeButton: { padding: 4 },
  closeText: { color: colors.mutedForeground, fontSize: fontSizes.xl },
  listTitle: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  empty: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  stopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stopType: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "600" },
  stopCoords: { color: colors.mutedForeground, fontSize: 13 },
  stopBy: { color: colors.mutedForeground, fontSize: fontSizes.xs },
  addTitle: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  input: {
    backgroundColor: colors.input,
    color: colors.foreground,
    borderRadius: radii.lg,
    padding: 12,
    fontSize: fontSizes.base,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    opacity: 1,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: { color: colors.primaryForeground, fontSize: fontSizes.base, fontWeight: "600" },
  error: { color: colors.destructiveForeground, backgroundColor: colors.errorContainer, borderRadius: radii.md, padding: spacing[3], fontSize: fontSizes.sm },
});
