import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { NavigationView } from "../navigation/NavigationView";
import type { NavigationState, Route } from "../navigation/types";
import { Icon } from "./Icon";

interface RideNavigationPanelProps {
  state: NavigationState;
  active: boolean;
  route: Route | null;
  selectingDestination: boolean;
  planning: boolean;
  hasNavigated: boolean;
  onStart: () => void;
  onExit: () => void;
  onEnd: () => void;
  onPlan: () => void;
  onCancelSelection: () => void;
}

/** Shows the route preview actions or the active turn-by-turn guidance controls. */
export function RideNavigationPanel({
  state,
  active,
  route,
  selectingDestination,
  planning,
  hasNavigated,
  onStart,
  onExit,
  onEnd,
  onPlan,
  onCancelSelection,
}: RideNavigationPanelProps) {
  if (active) {
    return (
      <View style={styles.guidance}>
        <NavigationView state={state} />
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
        </View>
      </View>
    );
  }

  if (route) {
    return (
      <View style={styles.routePanel}>
        <View style={styles.summary}>
          <View>
            <Text style={styles.eyebrow}>ROUTE PREVIEW</Text>
            <Text style={styles.distance}>{formatDistance(route.distanceMeters)}</Text>
          </View>
          <Text style={styles.duration}>{formatDuration(route.durationSeconds)}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={onStart}
            style={styles.primaryButton}
          >
            <Icon
              name={hasNavigated ? "Play" : "Route"}
              size={17}
              color={colors.primaryForeground}
            />
            <Text style={styles.primaryButtonText}>
              {hasNavigated ? "Resume" : "Start"}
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
      </View>
    );
  }

  if (selectingDestination) {
    return (
      <View style={styles.routePanel}>
        <View style={styles.promptRow}>
          <Text style={styles.promptText}>Long-press the map to set a destination</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel route selection"
            onPress={onCancelSelection}
            style={styles.iconButton}
          >
            <Icon name="Close" size={18} color={colors.foreground} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.routePanel}>
      <Pressable
        accessibilityRole="button"
        disabled={planning}
        onPress={onPlan}
        style={[styles.primaryButton, planning && styles.disabled]}
      >
        <Icon name="Route" size={17} color={colors.primaryForeground} />
        <Text style={styles.primaryButtonText}>
          {planning ? "Finding route…" : "Plan a route"}
        </Text>
      </Pressable>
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

const styles = StyleSheet.create({
  guidance: { gap: spacing[2] },
  routePanel: {
    padding: spacing[4],
    gap: spacing[3],
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  eyebrow: {
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  distance: {
    color: colors.foreground,
    fontSize: fontSizes["2xl"],
    fontWeight: "700",
  },
  duration: { color: colors.mutedForeground, fontSize: fontSizes.base },
  actions: { flexDirection: "row", gap: spacing[2] },
  primaryButton: {
    minHeight: 48,
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    borderRadius: radii.lg,
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.base,
    fontWeight: "700",
  },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[3],
    borderRadius: radii.lg,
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
    borderRadius: radii.lg,
    backgroundColor: colors.destructive,
  },
  endButtonText: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
  promptRow: { flexDirection: "row", alignItems: "center", gap: spacing[2] },
  promptText: { flex: 1, color: colors.foreground, fontSize: fontSizes.sm },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.secondary,
  },
  disabled: { opacity: 0.6 },
});
