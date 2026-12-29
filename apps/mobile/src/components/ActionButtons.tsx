/** Bottom action bar: safety + tracking + media controls.
 *
 * Compact layout per the "make it feel better" feedback:
 *   - Row 1: Pull over | SOS | Download offline (3 pills side by side)
 *   - Row 2: Previous | Play/pause | Next (44 dp media buttons)
 *   - No jam link input here — that lives in the Spotify music card above.
 *
 * Every button is a pill with tonal surface + shadow depth, 44-56 dp touch target.
 */

import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";
import { SosButton } from "./SosButton";

interface ActionButtonsProps {
  onSos: () => void;
  onPullover: () => void;
  onDownloadOffline: () => void;
  onMediaPlayPause: () => void;
  onMediaNext: () => void;
  onMediaPrevious: () => void;
  onShareJamLink: () => void;
}

export function ActionButtons({
  onSos,
  onPullover,
  onDownloadOffline,
  onMediaPlayPause,
  onMediaNext,
  onMediaPrevious,
  onShareJamLink,
}: ActionButtonsProps) {
  return (
    <View style={styles.container}>
      {/* Row 1: Safety actions — 3 pills side by side */}
      <View style={styles.row}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Pull over"
          style={styles.pill}
          activeOpacity={0.8}
          onPress={onPullover}
        >
          <Icon name="MapPin" size={18} color={colors.foreground} />
          <Text style={styles.pillText}>Pull over</Text>
        </TouchableOpacity>
        <SosButton onSos={onSos} style={styles.sosPill} />
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Download offline"
          style={styles.pill}
          activeOpacity={0.8}
          onPress={onDownloadOffline}
        >
          <Icon name="Download" size={18} color={colors.foreground} />
          <Text style={styles.pillText}>Download</Text>
        </TouchableOpacity>
      </View>

      {/* Row 2: Media controls — compact 44 dp buttons */}
      <View style={styles.mediaRow}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Previous track"
          style={styles.mediaButton}
          activeOpacity={0.8}
          onPress={onMediaPrevious}
        >
          <Icon name="SkipPrevious" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Play / pause"
          style={styles.mediaButton}
          activeOpacity={0.8}
          onPress={onMediaPlayPause}
        >
          <Icon name="Play" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Next track"
          style={styles.mediaButton}
          activeOpacity={0.8}
          onPress={onMediaNext}
        >
          <Icon name="SkipNext" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Share jam link"
          style={styles.mediaButton}
          activeOpacity={0.8}
          onPress={onShareJamLink}
        >
          <Icon name="Share" size={18} color={colors.foreground} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    left: spacing[3],
    right: spacing[3],
    zIndex: 20,
    width: "100%",
  },
  row: {
    flexDirection: "row",
    gap: spacing[1],
    marginBottom: spacing[1],
  },
  pill: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.full,
    paddingVertical: spacing[2],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    boxShadow: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
  },
  sosPill: {
    flex: 1,
    backgroundColor: colors.destructive,
    borderRadius: radii.full,
    paddingVertical: spacing[2],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  pillText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "600",
    textAlign: "center",
  },
  mediaRow: {
    flexDirection: "row",
    gap: spacing[1],
    alignItems: "center",
    justifyContent: "center",
  },
  mediaButton: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
  },
});
