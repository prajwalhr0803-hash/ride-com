import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";
import { SosButton } from "./SosButton";

interface ActionButtonsProps {
  tracking: boolean;
  onToggleTracking: () => void;
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
}

export function ActionButtons({
  tracking,
  onToggleTracking,
  onSos,
  onPullover,
  onDownloadOffline,
}: ActionButtonsProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={tracking ? "Stop tracking" : "Start tracking"}
        style={[styles.button, tracking && styles.trackingActive]}
        activeOpacity={0.8}
        onPress={onToggleTracking}
      >
        <Icon
          name={tracking ? "StopCircle" : "Play"}
          size={18}
          color={tracking ? colors.primaryForeground : colors.foreground}
        />
        <Text style={styles.buttonText}>
          {tracking ? "Stop tracking" : "Start tracking"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Pull over"
        style={styles.button}
        activeOpacity={0.8}
        onPress={onPullover}
      >
        <Icon name="MapPin" size={18} color={colors.foreground} />
        <Text style={styles.buttonText}>Pull over</Text>
      </TouchableOpacity>
      <SosButton onSos={onSos} style={styles.sosButton} />
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Download offline"
        style={styles.button}
        activeOpacity={0.8}
        onPress={onDownloadOffline}
      >
        <Icon name="Download" size={18} color={colors.foreground} />
        <Text style={styles.buttonText}>Download offline</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 120,
    left: spacing[4],
    right: spacing[4],
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[2],
    zIndex: 20,
  },
  button: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingVertical: spacing[2],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    minWidth: 72,
  },
  trackingActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sosButton: {
    flex: 1,
    minWidth: 72,
  },
  buttonText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
    marginTop: spacing[1],
  },
});
