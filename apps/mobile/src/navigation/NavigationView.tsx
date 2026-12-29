import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon, type IconName } from "../components/Icon";
import { LaneStrip } from "./LaneStrip";
import type { NavigationState, TurnDirection } from "./types";
import type { LaneArrow } from "./navHelpers";
import {
  displayInstruction,
  formatArrivalTime,
  formatDistance,
  formatDuration,
  formatTimeDifference,
  laneArrowsForTurn,
} from "./navHelpers";

interface NavigationViewProps {
  state: NavigationState;
  timeSavedSeconds?: number;
}

const TURN_ICONS: Record<TurnDirection, IconName> = {
  depart: "Play",
  straight: "Straight",
  slight_left: "SlightLeft",
  left: "TurnLeft",
  sharp_left: "SharpLeft",
  uturn_left: "UturnLeft",
  uturn_right: "UturnRight",
  sharp_right: "SharpRight",
  right: "TurnRight",
  slight_right: "SlightRight",
  merge: "Merge",
  fork_left: "ForkLeft",
  fork_right: "ForkRight",
  exit_ramp: "ExitRamp",
  roundabout: "Roundabout",
  arrive: "Flag",
};

const ARROW_LABELS: Record<TurnDirection, string> = {
  depart: "Continue straight",
  straight: "Continue straight",
  slight_left: "Bear left",
  left: "Turn left",
  sharp_left: "Sharp left",
  uturn_left: "Make a U-turn left",
  uturn_right: "Make a U-turn right",
  sharp_right: "Sharp right",
  right: "Turn right",
  slight_right: "Bear right",
  merge: "Merge",
  fork_left: "Keep left",
  fork_right: "Keep right",
  exit_ramp: "Take the ramp",
  roundabout: "At the roundabout",
  arrive: "You have arrived",
};

/** Google Maps turn card: green surface, oversized white arrow, tabular
 *  distance, instruction + street, ETA pill, plus lane guidance strip below. */
export function NavigationView({ state, timeSavedSeconds = 0 }: NavigationViewProps) {
  if (state.status === "idle") return null;

  const nextTurn = state.nextTurn;
  const isArrived = state.status === "arrived";
  const isRerouting = state.status === "off_route" || state.status === "rerouting";

  const icon: IconName =
    isArrived ? "Flag" : isRerouting ? "Route" : nextTurn ? TURN_ICONS[nextTurn.type] : "Straight";
  const arrowLabel =
    isArrived ? "You have arrived" : isRerouting ? state.status === "rerouting" ? "Finding a better route" : "Off route — recalculating"
      : nextTurn ? ARROW_LABELS[nextTurn.type] : "Continue straight";

  const laneArrows: LaneArrow[] = nextTurn ? laneArrowsForTurn(nextTurn.type) : ["straight"];

  if (isArrived) {
    return (
      <View style={styles.notice}>
        <View style={styles.arrowBox}>
          <Icon name="Flag" size={44} color={colors.destructiveForeground} />
        </View>
        <View style={styles.noticeTextColumn}>
          <Text style={styles.noticeText}>You have arrived</Text>
          {nextTurn && nextTurn.instruction && (
            <Text style={styles.arrivalDetail}>{nextTurn.instruction}</Text>
          )}
        </View>
      </View>
    );
  }

  if (isRerouting) {
    return (
      <View style={styles.notice}>
        <View style={styles.arrowBox}>
          <Icon name="Route" size={44} color={colors.destructiveForeground} />
        </View>
        <View style={styles.noticeTextColumn}>
          <Text style={styles.noticeText}>
            {state.status === "rerouting" ? "Finding a better route" : "Off route — recalculating"}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.turnRow}>
        <View style={styles.arrowBox} accessibilityLabel={arrowLabel} accessible>
          <Icon name={icon} size={56} color={colors.destructiveForeground} />
          {nextTurn?.type === "roundabout" && nextTurn.exitNumber && (
            <View style={styles.exitBadge}>
              <Text style={styles.exitBadgeText}>{nextTurn.exitNumber}</Text>
            </View>
          )}
          {nextTurn?.type === "exit_ramp" && nextTurn.exitNumber && (
            <View style={styles.exitBadge}>
              <Text style={styles.exitBadgeText}>EXIT {nextTurn.exitNumber}</Text>
            </View>
          )}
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
          <LaneStrip lanes={laneArrows} />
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
    position: "relative",
  },
  exitBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    paddingHorizontal: spacing[1],
    paddingVertical: 1,
  },
  exitBadgeText: {
    color: colors.primaryForeground,
    fontSize: fontSizes.xs,
    fontWeight: "700",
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
  noticeTextColumn: { flex: 1, gap: spacing[1] },
  noticeText: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.lg,
    fontWeight: "600",
    flex: 1,
  },
  arrivalDetail: {
    color: colors.onNavTurnMuted,
    fontSize: fontSizes.base,
  },
});
