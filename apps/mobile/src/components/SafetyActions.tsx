/** Safety row above the music card: pull-over (bike-on-side-stand icon)
 *  circular button on the left, central SOS button, spacer on the right
 *  keeps SOS optically centered. All targets ≥44px, press scales 0.96. */
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

interface SafetyActionsProps {
  onSos: () => void;
  onPullover: () => void;
  onInviteViewer: () => void;
}

export function SafetyActions({ onSos, onPullover, onInviteViewer }: SafetyActionsProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Pull over"
        onPress={onPullover}
        style={({ pressed }) => [styles.sideColumn, pressed && styles.pressed]}
      >
        <View style={styles.pulloverCircle}>
          <Icon name="Bike" size={26} color={colors.foreground} />
        </View>
        <Text style={styles.caption}>Pull over</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="SOS"
        onPress={onSos}
        style={({ pressed }) => [styles.sosCircle, pressed && styles.pressed]}
      >
        <Icon name="AlertCircle" size={20} color={colors.destructiveForeground} />
        <Text style={styles.sosText}>SOS</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Invite viewer"
        onPress={onInviteViewer}
        style={({ pressed }) => [styles.sideColumn, pressed && styles.pressed]}
      >
        <View style={styles.pulloverCircle}>
          <Icon name="Share" size={24} color={colors.foreground} />
        </View>
        <Text style={styles.caption}>Invite</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
  },
  sideColumn: { alignItems: "center", gap: spacing[1], width: 64 },
  pulloverCircle: {
    width: 56, height: 56, borderRadius: radii.full,
    backgroundColor: colors.card,
    borderWidth: 1, borderColor: "rgba(0, 0, 0, 0.08)",
    alignItems: "center", justifyContent: "center",
    boxShadow: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
  },
  caption: { color: colors.foreground, fontSize: fontSizes.xs, fontWeight: "600" },
  sosCircle: {
    width: 72, height: 72, borderRadius: radii.full,
    backgroundColor: colors.destructive,
    alignItems: "center", justifyContent: "center", gap: 2,
    boxShadow: "0 2px 4px rgba(179, 38, 30, 0.35), 0 4px 12px rgba(179, 38, 30, 0.25)",
  },
  sosText: { color: colors.destructiveForeground, fontSize: fontSizes.base, fontWeight: "800" },
  pressed: { transform: [{ scale: 0.96 }] },
});
