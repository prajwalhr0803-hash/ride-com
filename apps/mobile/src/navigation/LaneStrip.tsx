/** Lane guidance strip: row of small lane arrows under the main turn banner.
 *  Bright white arrows show lanes you can use; dimmed arrows show lanes that
 *  turn away or end. Lane data comes from the routing engine (simulated here
 *  from the turn type). */

import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, spacing } from "../design/styles";
import { Icon, type IconName } from "../components/Icon";
import type { LaneArrow } from "./navHelpers";

const LANE_ICONS: Record<LaneArrow, IconName> = {
  straight: "Straight",
  left: "TurnLeft",
  right: "TurnRight",
  slight_left: "SlightLeft",
  slight_right: "SlightRight",
  merge: "Merge",
};

const LANE_LABELS: Record<LaneArrow, string> = {
  straight: "Straight",
  left: "Left",
  right: "Right",
  slight_left: "Bear left",
  slight_right: "Bear right",
  merge: "Merge",
};

interface LaneStripProps {
  lanes: LaneArrow[];
}

export function LaneStrip({ lanes }: LaneStripProps) {
  return (
    <View style={styles.laneStrip}>
      {lanes.map((lane, i) => (
        <View key={i} style={styles.laneArrowContainer}>
          <Icon name={LANE_ICONS[lane]} size={16} color={colors.foreground} />
          <Text style={styles.laneLabel}>{LANE_LABELS[lane]}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  laneStrip: {
    flexDirection: "row",
    gap: spacing[2],
    marginTop: spacing[1],
  },
  laneArrowContainer: {
    alignItems: "center",
    gap: spacing[1],
  },
  laneLabel: {
    color: colors.onNavTurnMuted,
    fontSize: fontSizes.xs,
    fontWeight: "600",
  },
});
