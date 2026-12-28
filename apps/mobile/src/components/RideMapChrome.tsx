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
  position: QueuedPoint | null;
  route: RoutePlan;
  queueCount: number;
  actionStatus: string;
  packStatus: string;
  error?: string;
  onAddStop: (input: { lat: number; lng: number; type: string; label?: string }) => void;
  onSelectStop: (stop: { lat: number; lng: number }) => void;
}

/** Keeps the brand, map status and native stops sheet above the live map. */
export function RideMapChrome({
  position,
  route,
  queueCount,
  actionStatus,
  packStatus,
  error = "",
  onAddStop,
  onSelectStop,
}: RideMapChromeProps) {
  const insets = useSafeAreaInsets();
  const [stopsPresented, setStopsPresented] = useState(false);
  const stops = routeWaypoints(route);

  return (
    <View pointerEvents="box-none" style={styles.root}>
      <View style={[styles.brand, { top: insets.top + spacing[3] }]}>
        <Icon name="Route" size={16} color={colors.primary} />
        <Text style={styles.brandText}>RIDECOM</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open route stops"
        onPress={() => setStopsPresented(true)}
        style={[styles.stopsButton, { top: insets.top + spacing[3] }]}
      >
        <Icon name="MapPin" size={17} color={colors.foreground} />
        <Text style={styles.stopsButtonText}>Stops</Text>
      </Pressable>

      {(actionStatus || packStatus || error) && (
        <View style={[styles.statusStack, { bottom: 220 + insets.bottom }]}>
          {[actionStatus, packStatus, error].filter(Boolean).map((message) => (
            <Text key={message} style={styles.statusText}>
              {message}
            </Text>
          ))}
        </View>
      )}
      {position && (
        <Text style={[styles.gpsMeta, { bottom: 82 + insets.bottom }]}>
          {`GPS · ${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} · ±${Math.round(position.accuracyM)} m`}
        </Text>
      )}
      <Text style={[styles.queueMeta, { bottom: 58 + insets.bottom }]}>
        {queueCount === 0
          ? "Offline queue clear"
          : `${queueCount} position(s) waiting to sync`}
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
  brand: {
    position: "absolute",
    left: spacing[4],
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brandText: {
    color: colors.foreground,
    fontSize: fontSizes.xs,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  stopsButton: {
    position: "absolute",
    right: spacing[4] + 64,
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radii.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stopsButtonText: { color: colors.foreground, fontSize: fontSizes.sm },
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
