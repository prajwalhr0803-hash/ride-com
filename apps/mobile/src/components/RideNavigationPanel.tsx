import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { NavigationView } from "../navigation/NavigationView";
import type { NavigationState, Route } from "../navigation/types";

interface RideNavigationPanelProps {
  state: NavigationState;
  active: boolean;
  route: Route | null;
  suggestedRoute: Route | null;
  timeSavedSeconds: number;
  riderCount: number;
  planning: boolean;
  hasNavigated: boolean;
  loading: boolean;
  onStart: () => void;
  onExit: () => void;
  onEnd: () => void;
  onAcceptSuggestion: () => void;
  onRejectSuggestion: () => void;
  /** Manual arrival (wireframe "Arrived"): shows the stop-arrival choice. */
  onArrived?: () => void;
}

/** Shows single-destination route summary actions or active guidance.
 *  Multi-stop preview lives in RoutePreview (wireframe flow).
 *  Destination search lives in the map header (Google Maps UX). */
export function RideNavigationPanel({
  state,
  active,
  route,
  suggestedRoute,
  timeSavedSeconds,
  riderCount,
  planning,
  hasNavigated,
  loading,
  onStart,
  onExit,
  onEnd,
  onAcceptSuggestion,
  onRejectSuggestion,
  onArrived,
}: RideNavigationPanelProps) {
  if (active) {
    return (
      <View style={styles.guidance}>
        <Text style={styles.rideStatus}>
          {`Ride active · ${riderCount} rider${riderCount !== 1 ? "s" : ""}`}
        </Text>
        <NavigationView state={state} timeSavedSeconds={timeSavedSeconds} />
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onExit}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>Exit navigation</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onEnd}
            style={styles.endButton}
          >
            <Text style={styles.endButtonText}>End route</Text>
          </Pressable>
          {onArrived && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Arrived at stop"
              onPress={onArrived}
              style={styles.arrivedButton}
            >
              <Text style={styles.arrivedButtonText}>Arrived</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  if (route) {
    return (
      <View style={styles.routePanel}>
        <View style={styles.summary}>
          <Text style={styles.distance}>{formatDistance(route.distanceMeters)}</Text>
          <View style={styles.metrics}>
            <Text style={styles.eta}>{`ETA ${formatArrivalTime(route.durationSeconds)}`}</Text>
            <Text style={styles.secondary}>{formatDuration(route.durationSeconds)}</Text>
            {timeSavedSeconds !== 0 && (
              <Text style={styles.saving}>{formatDifference(timeSavedSeconds)}</Text>
            )}
          </View>
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onStart} disabled={loading} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>{loading ? "Starting…" : hasNavigated ? "Resume" : "Start"}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onEnd} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>End route</Text>
          </Pressable>
        </View>
        {suggestedRoute && (
          <View testID="route-suggestion" style={styles.suggestion}>
            <Text style={styles.suggestionTitle}>Suggested alternative</Text>
            <Text style={styles.secondary}>{`ETA ${formatArrivalTime(suggestedRoute.durationSeconds)}`}</Text>
            <Text style={styles.secondary}>{formatDifference(route.durationSeconds - suggestedRoute.durationSeconds)}</Text>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={onAcceptSuggestion} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Accept suggestion</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={onRejectSuggestion} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Keep current route</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    );
  }

  if (planning) {
    return (
      <View style={styles.routePanel}>
        <Text style={styles.promptText}>Finding route…</Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  guidance: { gap: spacing[2] },
  routePanel: {
    padding: spacing[4],
    gap: spacing[3],
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  summary: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  distance: { color: colors.foreground, fontSize: fontSizes["2xl"], fontWeight: "700" },
  metrics: { alignItems: "flex-end", gap: spacing[1] },
  eta: { color: colors.foreground, fontSize: fontSizes.base, fontWeight: "700" },
  secondary: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  saving: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "600" },
  suggestion: { gap: spacing[1], padding: spacing[3], borderRadius: radii.lg, backgroundColor: colors.secondary },
  suggestionTitle: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "700" },
  primaryButton: {
    minHeight: 48, flex: 1, alignItems: "center", justifyContent: "center",
    paddingHorizontal: spacing[3], borderRadius: radii.full, backgroundColor: colors.primary,
  },
  primaryButtonText: { color: colors.primaryForeground, fontSize: fontSizes.sm, fontWeight: "700" },
  rideStatus: {
    alignSelf: "flex-start",
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
    borderRadius: radii.full,
  },
  actions: { flexDirection: "row", gap: spacing[2] },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[3],
    borderRadius: radii.full,
    backgroundColor: colors.secondary,
  },
  secondaryButtonText: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
  endButton: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.full,
    backgroundColor: colors.destructive,
  },
  endButtonText: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
  arrivedButton: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.full,
    backgroundColor: colors.success,
  },
  arrivedButtonText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
  },
  promptText: { flex: 1, color: colors.foreground, fontSize: fontSizes.sm },
});

function formatDistance(meters: number): string {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} hr ${minutes % 60} min` : `${minutes} min`;
}

function formatArrivalTime(seconds: number): string {
  return new Date(Date.now() + seconds * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatDifference(seconds: number): string {
  const minutes = Math.round(Math.abs(seconds) / 60);
  if (seconds > 0) return `Saves ${minutes} min`;
  if (seconds < 0) return `${minutes} min slower`;
  return "Same estimated time";
}
