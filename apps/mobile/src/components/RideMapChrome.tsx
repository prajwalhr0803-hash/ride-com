import { useEffect, useRef, useState } from "react";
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
}: RideMapChromeProps) {
  const insets = useSafeAreaInsets();
  const [stopsPresented, setStopsPresented] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stops = routeWaypoints(routePlan);

  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMessage(message);
    setToastVisible(true);
    toastTimer.current = setTimeout(() => {
      setToastVisible(false);
      setTimeout(() => setToastMessage(""), 300);
      toastTimer.current = null;
    }, 3500);
  };

  useEffect(() => {
    const next = (actionStatus || packStatus || error || "").trim();
    if (next) showToast(next);
  }, [actionStatus, packStatus, error]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    []
  );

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
          accessibilityLabel="Open route stops list"
          onPress={() => setStopsPresented(true)}
          style={styles.mapControlButton}
        >
          <Icon name="Route" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      {toastMessage && (
        <View
          style={[
            styles.toast,
            { bottom: 70 + insets.bottom, opacity: toastVisible ? 1 : 0 },
          ]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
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
  toast: {
    position: "absolute",
    left: "50%",
    transform: [{ translateX: "-50%" }],
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.3)",
    zIndex: 40,
  },
  toastText: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "600",
    textAlign: "center",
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
