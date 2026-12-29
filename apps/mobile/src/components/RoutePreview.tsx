import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import type { Route } from "../navigation/types";
import { Icon } from "./Icon";

interface RoutePreviewProps {
  route: Route;
  suggestedRoute: Route | null;
  timeSavedSeconds: number;
  hasNavigated: boolean;
  loading: boolean;
  onStart: () => void;
  onEnd: () => void;
  onAcceptSuggestion: () => void;
  onRejectSuggestion: () => void;
}

/** Summarizes an ETA and makes an alternate-route choice explicit. */
export function RoutePreview({
  route,
  suggestedRoute,
  timeSavedSeconds,
  hasNavigated,
  loading,
  onStart,
  onEnd,
  onAcceptSuggestion,
  onRejectSuggestion,
}: RoutePreviewProps) {
  return (
    <View style={styles.root}>
      <View style={styles.summary}>
        <Text style={styles.distance}>{formatDistance(route.distanceMeters)}</Text>
        <View style={styles.metrics}>
          <Text style={styles.eta}>{`ETA ${formatArrivalTime(route.durationSeconds)}`}</Text>
          <Text style={styles.secondaryText}>{formatDuration(route.durationSeconds)}</Text>
          {timeSavedSeconds !== 0 && (
            <Text style={styles.saving}>{formatDifference(timeSavedSeconds)}</Text>
          )}
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          onPress={onStart}
          style={styles.primaryButton}
          disabled={loading}
        >
          {loading ? (
            <Icon name="Refresh" size={17} color={colors.primaryForeground} />
          ) : (
            <Icon
              name={hasNavigated ? "Play" : "Route"}
              size={17}
              color={colors.primaryForeground}
            />
          )}
          <Text style={styles.primaryButtonText}>
            {loading ? "Starting…" : hasNavigated ? "Resume" : "Start"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onEnd}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryButtonText}>End route</Text>
        </Pressable>
      </View>
      {suggestedRoute && (
        <View testID="route-suggestion" style={styles.suggestion}>
          <Text style={styles.suggestionTitle}>Suggested alternative</Text>
          <Text style={styles.secondaryText}>
            {`ETA ${formatArrivalTime(suggestedRoute.durationSeconds)}`}
          </Text>
          <Text style={styles.secondaryText}>
            {formatDifference(route.durationSeconds - suggestedRoute.durationSeconds)}
          </Text>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onAcceptSuggestion}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Accept suggestion</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onRejectSuggestion}
              style={styles.secondaryButton}
            >
              <Text style={styles.secondaryButtonText}>Keep current route</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

function formatDistance(meters: number): string {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(1)} km`
    : `${Math.round(meters)} m`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} hr ${minutes % 60} min` : `${minutes} min`;
}

function formatArrivalTime(seconds: number): string {
  return new Date(Date.now() + seconds * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDifference(seconds: number): string {
  const minutes = Math.round(Math.abs(seconds) / 60);
  if (seconds > 0) return `Saves ${minutes} min`;
  if (seconds < 0) return `${minutes} min slower`;
  return "Same estimated time";
}

const styles = StyleSheet.create({
  root: {
    padding: spacing[4],
    gap: spacing[3],
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  distance: {
    color: colors.foreground,
    fontSize: fontSizes["2xl"],
    fontWeight: "700",
  },
  metrics: { alignItems: "flex-end", gap: spacing[1] },
  eta: { color: colors.foreground, fontSize: fontSizes.base, fontWeight: "700" },
  secondaryText: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  saving: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "600" },
  suggestion: {
    gap: spacing[1],
    padding: spacing[3],
    borderRadius: radii.lg,
    backgroundColor: colors.secondary,
  },
  suggestionTitle: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
  },
  actions: { flexDirection: "row", gap: spacing[2] },
  primaryButton: {
    minHeight: 48,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radii.full,
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[2],
    borderRadius: radii.full,
    backgroundColor: colors.secondary,
  },
  secondaryButtonText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
  },
});
