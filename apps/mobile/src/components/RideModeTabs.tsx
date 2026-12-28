import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

export type RideMode = "create" | "join";

interface RideModeTabsProps {
  mode: RideMode;
  onModeChange: (mode: RideMode) => void;
}

/** Let riders choose whether to lead or join before showing the matching form. */
export function RideModeTabs({ mode, onModeChange }: RideModeTabsProps) {
  return (
    <View style={styles.switch} accessibilityRole="tablist">
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === "create" }}
        onPress={() => onModeChange("create")}
        style={[styles.tab, mode === "create" && styles.selected]}
      >
        <Icon
          name="Route"
          size={17}
          color={mode === "create" ? colors.primary : colors.mutedForeground}
        />
        <Text style={[styles.label, mode === "create" && styles.labelSelected]}>
          Start a ride
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected: mode === "join" }}
        onPress={() => onModeChange("join")}
        style={[styles.tab, mode === "join" && styles.selected]}
      >
        <Icon
          name="Group"
          size={17}
          color={mode === "join" ? colors.primary : colors.mutedForeground}
        />
        <Text style={[styles.label, mode === "join" && styles.labelSelected]}>
          Join a ride
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  switch: {
    flexDirection: "row",
    gap: spacing[2],
    padding: spacing[1],
    borderRadius: radii.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    borderRadius: radii.md,
    paddingHorizontal: spacing[2],
  },
  selected: { backgroundColor: colors.accent },
  label: {
    color: colors.mutedForeground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
  labelSelected: { color: colors.foreground },
});
