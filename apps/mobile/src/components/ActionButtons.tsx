import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Play, StopCircle, MapPin, Download } from "lucide-react";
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
        style={[styles.button, styles.trackingButton, tracking && styles.active]}
        activeOpacity={0.8}
        onPress={onToggleTracking}
      >
        {tracking ? (
          <StopCircle size={18} strokeWidth={2.5} color="#ff7a59" />
        ) : (
          <Play size={18} strokeWidth={2.5} color="#f4f5f7" />
        )}
        <Text style={styles.buttonText}>
          {tracking ? "Stop tracking" : "Start tracking"}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={onPullover}
      >
        <MapPin size={18} strokeWidth={2} color="#f4f5f7" />
        <Text style={styles.buttonText}>Pull over</Text>
      </TouchableOpacity>
      <SosButton onSos={onSos} />
      <TouchableOpacity
        style={styles.button}
        activeOpacity={0.8}
        onPress={onDownloadOffline}
      >
        <Download size={18} strokeWidth={2} color="#f4f5f7" />
        <Text style={styles.buttonText}>Download offline</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 120,
    left: 16,
    right: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "center",
    zIndex: 20,
  },
  button: {
    flex: 1,
    backgroundColor: "#171a1f",
    borderWidth: 1,
    borderColor: "rgba(244, 245, 247, 0.16)",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    minHeight: 44,
    minWidth: 90,
  },
  active: {
    backgroundColor: "#2438e0",
    borderColor: "transparent",
  },
  trackingButton: {
    backgroundColor: "#171a1f",
  },
  buttonText: {
    color: "#f4f5f7",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: -0.01,
    marginTop: 4,
  },
});
