import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";
import { SosButton } from "./SosButton";

interface ActionButtonsProps {
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
}

export function ActionButtons({
  onSos,
  onPullover,
  onDownloadOffline,
}: ActionButtonsProps) {
  return (
    <View style={styles.container}>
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
        style={[styles.button, styles.downloadButton]}
        activeOpacity={0.8}
        onPress={onDownloadOffline}
      >
        <Icon name="Download" size={18} color={colors.foreground} />
        <Text style={styles.downloadButtonText}>Download offline</Text>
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
  sosButton: {
    flex: 1,
    minWidth: 72,
  },
  buttonText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
    marginTop: spacing[1],
    textAlign: "center",
  },
  downloadButton: {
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
  downloadButtonText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
    marginTop: spacing[1],
    textAlign: "center",
  },
});
