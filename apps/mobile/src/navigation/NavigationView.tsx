import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon, type IconName } from "../components/Icon";
import type { NavigationState, TurnDirection } from "./types";

interface NavigationViewProps {
  state: NavigationState;
  timeSavedSeconds?: number;
}

const TURN_ICONS: Record<TurnDirection, IconName> = {
  depart: "Play",
  straight: "ArrowUp",
  slight_left: "TurnLeft",
  left: "TurnLeft",
  sharp_left: "TurnLeft",
  uturn_left: "UturnLeft",
  uturn_right: "UturnRight",
  sharp_right: "TurnRight",
  right: "TurnRight",
  slight_right: "TurnRight",
  arrive: "Flag",
};

const ARROW_LABELS: Record<TurnDirection, string> = {
  depart: "Proceed",
  straight: "Keep straight",
  slight_left: "Bear left",
  left: "Turn left",
  sharp_left: "Sharp left",
  uturn_left: "Make a U-turn left",
  uturn_right: "Make a U-turn right",
  sharp_right: "Sharp right",
  right: "Turn right",
  slight_right: "Bear right",
  arrive: "Arrive",
};

/** Google Maps turn card: green surface, oversized white arrow, tabular
 *  distance, instruction + street, ETA pill. Replicated from GM3
 *  nav_turn_card colors in UI_REFERENCE.md (#00654f / #00513e). */
export function NavigationView({ state, timeSavedSeconds = 0 }: NavigationViewProps) {
  if (state.status === "idle") return null;

  const icon: IconName =
    state.status === "arrived"
      ? "Flag"
      : state.status === "off_route" || state.status === "rerouting"
        ? "Route"
        : state.nextTurn
          ? TURN_ICONS[state.nextTurn.type]
          : "ArrowUp";
  const arrowLabel =
    state.status === "arrived"
      ? "Arrive"
      : state.nextTurn
        ? ARROW_LABELS[state.nextTurn.type]
        : "Keep straight";

  if (state.status === "arrived") {
    return (
      <View style={styles.notice}>
        <View style={styles.arrowBox}>
          <Icon name="Flag" size={44} color={colors.destructiveForeground} />
        </View>
        <Text style={styles.noticeText}>You have arrived</Text>
      </View>
    );
  }

  if (state.status === "off_route" || state.status === "rerouting") {
    return (
      <View style={styles.notice}>
        <View style={styles.arrowBox}>
          <Icon name="Route" size={44} color={colors.destructiveForeground} />
        </View>
        <Text style={styles.noticeText}>
          {state.status === "rerouting" ? "Finding a better route" : "Off route — recalculating"}
        </Text>
      </View>
    );
  }

  const nextTurn = state.nextTurn;

  return (
    <View style={styles.container}>
      <View style={styles.turnRow}>
        <View
          style={styles.arrowBox}
          accessibilityLabel={arrowLabel}
          accessible
        >
          <Icon name={icon} size={56} color={colors.destructiveForeground} />
        </View>
        <View style={styles.turnTextContainer}>
          <Text style={styles.distance} selectable>
            {formatDistance(state.distanceToNextTurnMeters)}
          </Text>
          {nextTurn && (
            <>
              <Text style={styles.turnInstruction} selectable>
                {displayInstruction(nextTurn)}
              </Text>
              {nextTurn.streetName && (
                <Text style={styles.turnStreet}>{nextTurn.streetName}</Text>
              )}
            </>
          )}
        </View>
      </View>
      <View style={styles.etaPill}>
        <Text style={styles.eta} selectable>
          {`ETA ${formatArrivalTime(state.durationRemainingSeconds)}`}
        </Text>
        <Text style={styles.etaDot}>·</Text>
        <Text style={styles.totalDistance} selectable>
          {`${formatDistance(state.distanceRemainingMeters)} remaining · ${formatDuration(state.durationRemainingSeconds)}`}
        </Text>
        {timeSavedSeconds !== 0 && (
          <>
            <Text style={styles.etaDot}>·</Text>
            <Text style={styles.timeSaved}>{formatTimeDifference(timeSavedSeconds)}</Text>
          </>
        )}
      </View>
    </View>
  );
}

function formatDistance(meters: number): string {
  return meters >= 1000
    ? `${(meters / 1000).toFixed(1)} km`
    : `${Math.round(meters)} m`;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min`;
}

function formatArrivalTime(seconds: number): string {
  return new Date(Date.now() + seconds * 1000).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatTimeDifference(seconds: number): string {
  const minutes = Math.round(Math.abs(seconds) / 60);
  return seconds > 0 ? `Saves ${minutes} min` : `${minutes} min slower`;
}

function displayInstruction(turn: NonNullable<NavigationState["nextTurn"]>): string {
  return turn.maneuverType === "depart" || turn.type === "depart"
    ? "Continue straight"
    : turn.instruction;
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[3],
    padding: spacing[4],
    borderRadius: radii.xl,
    backgroundColor: colors.navTurn,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  turnRow: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  arrowBox: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  turnTextContainer: { flex: 1, gap: spacing[1] },
  distance: {
    color: colors.destructiveForeground,
    fontSize: fontSizes["4xl"],
    fontWeight: "700",
    lineHeight: 44,
    fontVariant: ["tabular-nums"],
  },
  turnInstruction: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.xl,
    fontWeight: "600",
    lineHeight: 26,
  },
  turnStreet: { color: colors.onNavTurnMuted, fontSize: fontSizes.base, lineHeight: 22 },
  etaPill: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing[1],
    alignSelf: "flex-start",
    backgroundColor: colors.navTurnNext,
    borderRadius: radii.full,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  eta: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  etaDot: { color: colors.onNavTurnMuted, fontSize: fontSizes.sm },
  totalDistance: {
    color: colors.onNavTurnMuted,
    fontSize: fontSizes.sm,
    fontVariant: ["tabular-nums"],
  },
  timeSaved: { color: colors.success, fontSize: fontSizes.sm, fontWeight: "700" },
  notice: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: radii.xl,
    backgroundColor: colors.navTurn,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  noticeText: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.lg,
    fontWeight: "600",
    flex: 1,
  },
});
