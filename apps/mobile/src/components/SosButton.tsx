import { StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

interface SosButtonProps {
  onSos: () => void;
  style?: StyleProp<ViewStyle>;
}

/** SOS button — sends immediately on press (no countdown). */
export function SosButton({
  onSos,
  style,
}: SosButtonProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel="SOS"
      style={[styles.button, style]}
      activeOpacity={0.8}
      onPress={onSos}
    >
      <View style={styles.labelContainer}>
        <Icon name="AlertCircle" size={16} color={colors.destructiveForeground} />
        <Text style={styles.label}>SOS</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.destructive,
    borderRadius: radii.full,
    paddingVertical: spacing[2],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    minWidth: 72,
    borderWidth: 1,
    borderColor: colors.destructive,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
  },
  label: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.sm,
    fontWeight: "700",
  },
});
