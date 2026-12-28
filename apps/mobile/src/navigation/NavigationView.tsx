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

/** Compact turn and remaining-distance guidance panel. */
export function NavigationView({ state, timeSavedSeconds = 0 }: NavigationViewProps) {
  if (state.status === "idle") return null;

  if (state.status === "arrived") {
    return (
      <View style={styles.notice}>
        <Icon name="Flag" size={20} color={colors.primary} />
        <Text style={styles.noticeText}>You have arrived</Text>
      </View>
    );
  }

  if (state.status === "off_route" || state.status === "rerouting") {
    return (
      <View style={styles.notice}>
        <Icon name="Route" size={20} color={colors.destructive} />
        <Text style={styles.noticeText}>
          {state.status === "rerouting" ? "Finding a better route" : "Off route — recalculating"}
        </Text>
      </View>
    );
  }

  const nextTurn = state.nextTurn;
  const icon = nextTurn ? TURN_ICONS[nextTurn.type] : "ArrowUp";

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.distance}>{formatDistance(state.distanceToNextTurnMeters)}</Text>
        <View style={styles.routeMetrics}>
          <Text style={styles.eta} selectable>
            {`ETA ${formatArrivalTime(state.durationRemainingSeconds)}`}
          </Text>
          <Text style={styles.totalDistance} selectable>
            {`${formatDistance(state.distanceRemainingMeters)} remaining · ${formatDuration(state.durationRemainingSeconds)}`}
          </Text>
          {timeSavedSeconds !== 0 && (
            <Text style={styles.timeSaved}>{formatTimeDifference(timeSavedSeconds)}</Text>
          )}
        </View>
      </View>
      {nextTurn && (
        <View style={styles.turnContainer}>
          <View style={styles.turnIcon}>
            <Icon name={icon} size={26} color={colors.primary} />
          </View>
          <View style={styles.turnTextContainer}>
            <Text style={styles.turnInstruction} selectable>
              {displayInstruction(nextTurn)}
            </Text>
            {nextTurn.streetName && (
              <Text style={styles.turnStreet}>{nextTurn.streetName}</Text>
            )}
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing[2],
  },
  routeMetrics: { alignItems: "flex-end", gap: spacing[1] },
  distance: {
    color: colors.foreground,
    fontSize: fontSizes["2xl"],
    fontWeight: "700",
  },
  eta: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "700" },
  totalDistance: {
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
    textAlign: "right",
  },
  timeSaved: { color: colors.primary, fontSize: fontSizes.xs, fontWeight: "700" },
  turnContainer: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  turnIcon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.md,
    backgroundColor: colors.secondary,
  },
  turnTextContainer: { flex: 1, gap: spacing[1] },
  turnInstruction: {
    color: colors.foreground,
    fontSize: fontSizes.base,
    fontWeight: "600",
  },
  turnStreet: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  notice: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noticeText: {
    color: colors.foreground,
    fontSize: fontSizes.base,
    fontWeight: "600",
  },
});
