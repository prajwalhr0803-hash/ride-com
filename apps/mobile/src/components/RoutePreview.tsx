import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import {
  distanceMeters,
  stopStatusColor,
  type RouteStop,
  type StopOrderMode,
} from "../route/route";
import { Icon } from "./Icon";

interface RoutePreviewProps {
  stops: RouteStop[];
  origin: { lat: number; lng: number } | null;
  orderMode: StopOrderMode;
  onOrderModeChange: (mode: StopOrderMode) => void;
  /** Optional: hidden when the preview is inline in the route panel. */
  onEditStops?: () => void;
  onStartNavigation: () => void;
}

/** Wireframe "Route preview": ordered pending stops with per-stop ETA and
 *  distance, a Fastest / Keep-my-order toggle, and Edit stops / Start
 *  navigation. Distances are straight-line legs from the rider; ETAs use
 *  a 30 km/h planning average until a routed leg is available. */
export function RoutePreview({
  stops,
  origin,
  orderMode,
  onOrderModeChange,
  onEditStops,
  onStartNavigation,
}: RoutePreviewProps) {
  const legs = cumulativeLegs(stops, origin);
  const totalMeters = legs.at(-1)?.cumulativeMeters ?? 0;
  const totalSeconds = totalMeters / PLANNING_SPEED_MPS;
  const hasPending = stops.some((s) => s.status === "pending" || s.status === "active");

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Route preview</Text>
      <Text style={styles.total}>
        {`Total: ${formatDuration(totalSeconds)} · ${formatDistance(totalMeters)}`}
      </Text>
      <View style={styles.modes}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: orderMode === "fastest" }}
          onPress={() => onOrderModeChange("fastest")}
          style={[styles.modeButton, orderMode === "fastest" && styles.modeActive]}
        >
          <Text style={[styles.modeText, orderMode === "fastest" && styles.modeTextActive]}>Fastest</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: orderMode === "manual" }}
          onPress={() => onOrderModeChange("manual")}
          style={[styles.modeButton, orderMode === "manual" && styles.modeActive]}
        >
          <Text style={[styles.modeText, orderMode === "manual" && styles.modeTextActive]}>Keep my order</Text>
        </Pressable>
      </View>
      {stops.map((stop, index) => (
        <View key={stop.id} style={styles.row}>
          <View style={[styles.bar, { backgroundColor: stopStatusColor(stop) }]} />
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>
              {`${index + 1}${stop.priority === "urgent" ? " !" : ""} ${stop.label}`}
            </Text>
            <Text style={styles.rowSub}>
              {stop.status === "done"
                ? "Done"
                : `ETA ${formatArrivalTime(legs[index].cumulativeMeters / PLANNING_SPEED_MPS)} · ${formatDistance(legs[index].cumulativeMeters)}`}
            </Text>
          </View>
        </View>
      ))}
      {stops.length === 0 && <Text style={styles.empty}>Add a stop to preview the route.</Text>}
      <View style={styles.actions}>
        {onEditStops && (
          <Pressable accessibilityRole="button" onPress={onEditStops} style={styles.secondaryButton}>
            <Icon name="Pencil" size={16} color={colors.primary} />
            <Text style={styles.secondaryText}>Edit stops</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasPending }}
          disabled={!hasPending}
          onPress={onStartNavigation}
          style={[styles.primaryButton, !hasPending && styles.buttonDisabled]}
        >
          <Icon name="Route" size={16} color={colors.primaryForeground} />
          <Text style={styles.primaryText}>Start navigation</Text>
        </Pressable>
      </View>
    </View>
  );
}

const PLANNING_SPEED_MPS = 30 / 3.6;

/** Cumulative straight-line distance from the origin through each stop. */
export function cumulativeLegs(
  stops: RouteStop[],
  origin: { lat: number; lng: number } | null,
): { cumulativeMeters: number }[] {
  let from = origin;
  let total = 0;
  return stops.map((stop) => {
    if (from) total += distanceMeters(from, stop);
    from = stop;
    return { cumulativeMeters: total };
  });
}

function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} hr ${minutes % 60} min` : `${minutes} min`;
}

function formatArrivalTime(secondsFromNow: number): string {
  return new Date(Date.now() + secondsFromNow * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

const styles = StyleSheet.create({
  root: {
    padding: spacing[4], gap: spacing[3],
    borderRadius: radii.xl, backgroundColor: colors.card,
  },
  title: { color: colors.foreground, fontSize: fontSizes.xl, fontWeight: "700" },
  total: { color: colors.foreground, fontSize: fontSizes.base, fontWeight: "700" },
  modes: { flexDirection: "row", gap: spacing[2] },
  modeButton: {
    flex: 1, minHeight: 44, borderRadius: radii.md, borderWidth: 2, borderColor: colors.primary,
    alignItems: "center", justifyContent: "center", paddingHorizontal: spacing[2],
  },
  modeActive: { backgroundColor: colors.primary },
  modeText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" },
  modeTextActive: { color: colors.primaryForeground },
  row: {
    flexDirection: "row", gap: spacing[2], alignItems: "center",
    borderWidth: 1, borderColor: colors.border, borderRadius: radii.md, padding: spacing[2],
  },
  bar: { width: 8, height: 36, borderRadius: radii.sm },
  rowText: { flex: 1 },
  rowTitle: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "700" },
  rowSub: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  empty: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  actions: { flexDirection: "row", gap: spacing[2] },
  primaryButton: {
    flex: 1, minHeight: 48, flexDirection: "row", gap: spacing[2],
    alignItems: "center", justifyContent: "center",
    borderRadius: radii.md, backgroundColor: colors.primary, paddingHorizontal: spacing[2],
  },
  primaryText: { color: colors.primaryForeground, fontSize: fontSizes.sm, fontWeight: "700" },
  secondaryButton: {
    flex: 1, minHeight: 48, flexDirection: "row", gap: spacing[2],
    alignItems: "center", justifyContent: "center",
    borderRadius: radii.md, borderWidth: 2, borderColor: colors.primary, paddingHorizontal: spacing[2],
  },
  secondaryText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" },
  buttonDisabled: { opacity: 0.5 },
});
