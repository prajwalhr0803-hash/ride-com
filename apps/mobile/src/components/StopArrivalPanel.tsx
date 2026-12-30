import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

interface StopArrivalPanelProps {
  stopLabel: string;
  /** e.g. "Stop 2 of 4" — composed by the caller. */
  positionLabel: string;
  nextStopLabel: string | null;
  onProceedToNextStop: () => void;
  onEndNavigation: () => void;
}

/** Shown on reaching a stop: end the whole navigation here, or mark the
 *  stop done and proceed to the next one (Google Maps arrival pattern). */
export function StopArrivalPanel({
  stopLabel,
  positionLabel,
  nextStopLabel,
  onProceedToNextStop,
  onEndNavigation,
}: StopArrivalPanelProps) {
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.checkBadge}>
          <Icon name="Check" size={20} color={colors.primaryForeground} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>{positionLabel}</Text>
          <Text style={styles.title} numberOfLines={1}>{`Arrived at ${stopLabel}`}</Text>
          <Text style={styles.sub}>
            {nextStopLabel ? `Next: ${nextStopLabel}` : "That's every stop on this route"}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="End navigation"
          onPress={onEndNavigation}
          style={styles.secondaryButton}
        >
          <Text style={styles.secondaryText}>End navigation</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={nextStopLabel ? `Proceed to ${nextStopLabel}` : "Finish route"}
          onPress={onProceedToNextStop}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryText}>
            {nextStopLabel ? "Next stop" : "Finish"}
          </Text>
          <Icon name="ChevronRight" size={18} color={colors.primaryForeground} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    padding: spacing[4],
    gap: spacing[3],
    borderRadius: radii.xl,
    backgroundColor: colors.card,
    boxShadow: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
  },
  header: { flexDirection: "row", alignItems: "center", gap: spacing[3] },
  checkBadge: {
    width: 44, height: 44, borderRadius: radii.full,
    backgroundColor: colors.success,
    alignItems: "center", justifyContent: "center",
  },
  headerText: { flex: 1, gap: spacing[1] },
  eyebrow: { color: colors.mutedForeground, fontSize: fontSizes.xs, fontWeight: "700" },
  title: { color: colors.foreground, fontSize: fontSizes.lg, fontWeight: "700" },
  sub: { color: colors.mutedForeground, fontSize: fontSizes.sm },
  actions: { flexDirection: "row", gap: spacing[2] },
  primaryButton: {
    flex: 1, minHeight: 48, flexDirection: "row", gap: spacing[1],
    alignItems: "center", justifyContent: "center",
    paddingHorizontal: spacing[3], borderRadius: radii.md, backgroundColor: colors.primary,
  },
  primaryText: { color: colors.primaryForeground, fontSize: fontSizes.sm, fontWeight: "700" },
  secondaryButton: {
    flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center",
    paddingHorizontal: spacing[3], borderRadius: radii.md,
    borderWidth: 2, borderColor: colors.destructive,
  },
  secondaryText: { color: colors.destructive, fontSize: fontSizes.sm, fontWeight: "700" },
});
