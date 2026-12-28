import { StyleSheet, Text, View } from "react-native";

import type { NavigationState, TurnDirection } from "./types";

/** Props for the NavigationView component. */
interface NavigationViewProps {
  /** Current navigation state. */
  state: NavigationState;
}

/** Turn instruction icons as text (no icon dependency). */
const TURN_ICONS: Record<TurnDirection, string> = {
  depart: "▶",
  straight: "↑",
  slight_left: "↖",
  left: "↰",
  sharp_left: "↩",
  uturn_left: "↺",
  uturn_right: "↻",
  sharp_right: "↪",
  right: "↱",
  slight_right: "↗",
  arrive: "🏁",
};

/** Turn instruction display component. Shows the current maneuver with
 *  distance remaining. Without an active navigation state, renders nothing. */
export function NavigationView({ state }: NavigationViewProps) {
  if (state.status === "idle") {
    return null;
  }

  if (state.status === "arrived") {
    return (
      <View style={styles.arrived}>
        <Text style={styles.arrivedText}>🏁 You have arrived</Text>
      </View>
    );
  }

  if (state.status === "off_route") {
    return (
      <View style={styles.offRoute}>
        <Text style={styles.offRouteText}>⚠️ Off route - recalculating</Text>
      </View>
    );
  }

  const nextTurn = state.nextTurn;
  const icon = nextTurn ? TURN_ICONS[nextTurn.type] : "↑";
  const distanceText = state.distanceToNextTurnMeters >= 1000
    ? `${(state.distanceToNextTurnMeters / 1000).toFixed(1)} km`
    : `${Math.round(state.distanceToNextTurnMeters)} m`;
  const totalDistanceText = `${Math.round(state.distanceRemainingMeters / 1000)} km`;
  const totalTimeText = `${Math.floor(state.durationRemainingSeconds / 60)} min`;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.distance}>{distanceText}</Text>
        <Text style={styles.totalDistance}>{totalDistanceText} • {totalTimeText}</Text>
      </View>
      {nextTurn && (
        <View style={styles.turnContainer}>
          <Text style={styles.turnIcon}>{icon}</Text>
          <View style={styles.turnTextContainer}>
            <Text style={styles.turnInstruction}>{nextTurn.instruction}</Text>
            {nextTurn.streetName && (
              <Text style={styles.turnStreet}>{nextTurn.streetName}</Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  distance: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
  totalDistance: {
    color: "#888888",
    fontSize: 14,
  },
  turnContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  turnIcon: {
    color: "#2563eb",
    fontSize: 32,
  },
  turnTextContainer: {
    flex: 1,
  },
  turnInstruction: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  turnStreet: {
    color: "#aaaaaa",
    fontSize: 14,
  },
  arrived: {
    alignItems: "center",
    paddingVertical: 24,
  },
  arrivedText: {
    color: "#4ade80",
    fontSize: 18,
    fontWeight: "600",
  },
  offRoute: {
    alignItems: "center",
    paddingVertical: 24,
  },
  offRouteText: {
    color: "#fbbf24",
    fontSize: 18,
    fontWeight: "600",
  },
});
