import { useState } from "react";
import { BottomSheet, Host } from "@expo/ui";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import type { QueuedPoint } from "../interfaces/offline";
import { routeWaypoints, type RoutePlan } from "../route/route";
import { Icon } from "./Icon";
import { StopListPanel } from "./StopListPanel";

interface RideMapChromeProps {
  accessToken?: string;
  position: QueuedPoint | null;
  routePlan: RoutePlan;
  queueCount: number;
  navigationActive?: boolean;
  navigationControlsTop?: number;
  actionStatus: string;
  packStatus: string;
  error?: string;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  onSelectStop: (stop: { lat: number; lng: number }) => void;
  onToggleStopMode: () => void;
  stopMode: boolean;
}

/** Keeps the brand, map status and stops controls above the live map. */
export function RideMapChrome({
  accessToken = "",
  position,
  routePlan,
  queueCount,
  navigationActive = false,
  navigationControlsTop = 0,
  actionStatus,
  packStatus,
  error = "",
  onAddStop,
  onSelectStop,
  onToggleStopMode,
  stopMode,
}: RideMapChromeProps) {
  const insets = useSafeAreaInsets();
  const [stopsPresented, setStopsPresented] = useState(false);
  const stops = routeWaypoints(routePlan);

  return (
    <View pointerEvents="box-none" style={styles.root}>
      <View
        style={[
          styles.mapControls,
          navigationActive && styles.activeMapControls,
          { top: navigationActive ? navigationControlsTop : spacing[2] },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={stopMode ? "Stop adding stops" : "Add stop"}
          onPress={onToggleStopMode}
          style={[styles.mapControlButton, stopMode && styles.stopModeActive]}
        >
          <Icon name={stopMode ? "Close" : "MapPin"} size={20} color={colors.foreground} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open route stops list"
          onPress={() => setStopsPresented(true)}
          style={styles.mapControlButton}
        >
          <Icon name="Route" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      {(actionStatus || packStatus || error) && (
        <View style={[styles.statusStack, { bottom: 220 + insets.bottom }]}>
          {[actionStatus, packStatus, error].filter(Boolean).map((message) => (
            <Text key={message} style={styles.statusText}>{message}</Text>
          ))}
        </View>
      )}
      {position && (
        <Text style={[styles.gpsMeta, { bottom: 82 + insets.bottom }]}>
          {`GPS · ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} · ±${Math.round(position.accuracyM)} m`}
        </Text>
      )}
      <Text style={[styles.queueMeta, { bottom: 58 + insets.bottom }]}>
        {queueCount === 0 ? "Offline queue clear" : `${queueCount} position(s) waiting to sync`}
      </Text>

      <Host>
        <BottomSheet
          isPresented={stopsPresented}
          onDismiss={() => setStopsPresented(false)}
          snapPoints={["half", "full"]}
          containerColor={colors.card}
          testID="stops-sheet"
        >
          <StopListPanel
            accessToken={accessToken}
            stops={stops}
            latestFix={position}
            onAddStop={onAddStop}
            onSelectStop={onSelectStop}
            onClose={() => setStopsPresented(false)}
            error={error}
          />
        </BottomSheet>
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill },
  mapControls: {
    position: "absolute",
    right: spacing[4],
    gap: spacing[2],
    zIndex: 25,
  },
  activeMapControls: { flexDirection: "row" },
  mapControlButton: {
    height: 44,
    width: 44,
    borderRadius: radii.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stopModeActive: {
    backgroundColor: colors.destructive,
    borderColor: colors.destructive,
  },
  statusStack: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    gap: spacing[1],
  },
  statusText: {
    color: colors.foreground,
    backgroundColor: colors.card,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radii.md,
    overflow: "hidden",
    fontSize: fontSizes.xs,
  },
  gpsMeta: {
    position: "absolute",
    left: spacing[4],
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
  },
  queueMeta: {
    position: "absolute",
    left: spacing[4],
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
  },
});
