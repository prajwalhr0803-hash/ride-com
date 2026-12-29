import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { NavigationView } from "../navigation/NavigationView";
import type { NavigationState, Route } from "../navigation/types";
import { RoutePreview } from "./RoutePreview";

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
}

/** Shows route preview actions or active turn-by-turn guidance controls.
 *  Destination search lives in the map header (Google Maps UX — no separate
 *  "Plan a route" button needed). */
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
        </View>
      </View>
    );
  }

  if (route) {
    return (
      <RoutePreview
        route={route}
        suggestedRoute={suggestedRoute}
        timeSavedSeconds={timeSavedSeconds}
        hasNavigated={hasNavigated}
        loading={loading}
        onStart={onStart}
        onEnd={onEnd}
        onAcceptSuggestion={onAcceptSuggestion}
        onRejectSuggestion={onRejectSuggestion}
      />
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
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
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
  promptText: { flex: 1, color: colors.foreground, fontSize: fontSizes.sm },
});
