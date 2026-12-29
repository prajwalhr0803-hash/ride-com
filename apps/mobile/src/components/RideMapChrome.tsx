import { useEffect, useRef, useState } from "react";
import { BottomSheet, Host } from "@expo/ui";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import type { QueuedPoint } from "../interfaces/offline";
import { assignStopLetters, type RoutePlan, type RouteStop } from "../route/route";
import { Icon } from "./Icon";
import { StopListPanel } from "./StopListPanel";
interface RideMapChromeProps {
  position: QueuedPoint | null;
  routePlan: RoutePlan;
  stops?: RouteStop[];
  queueCount: number;
  navigationActive?: boolean;
  navigationControlsTop?: number;
  actionStatus: string;
  packStatus: string;
  error?: string;
  onRequestAddStop: () => void;
  onMoveStop: (fromIndex: number, toIndex: number) => void;
  onSelectStop: (stop: { lat: number; lng: number }) => void;
  stopsPresented: boolean;
  onStopsPresentedChange: (presented: boolean) => void;
}
/** Keeps the brand, map status and stops controls above the live map. */
export function RideMapChrome({
  position,
  routePlan,
  stops: passedStops,
  queueCount,
  navigationActive = false,
  navigationControlsTop = 0,
  actionStatus,
  packStatus,
  error = "",
  onRequestAddStop,
  onMoveStop,
  onSelectStop,
  stopsPresented,
  onStopsPresentedChange,
}: RideMapChromeProps) {
  const insets = useSafeAreaInsets();
  const setStopsPresented = onStopsPresentedChange;
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stops = passedStops ?? assignStopLetters(routePlan ?? { start: null, end: null, stops: [] });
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
          { top: navigationActive ? navigationControlsTop : spacing[2] + 96 },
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a stop"
          onPress={() => onRequestAddStop()}
          style={styles.mapControlButton}
        >
          <Icon name="MapPin" size={20} color={colors.foreground} />
        </Pressable>
        {navigationActive && (
          <View style={[
            styles.navFloatingButtons,
            { top: (navigationControlsTop || 0) + spacing[2] + 170 },
          ]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Search along route"
              onPress={() => onRequestAddStop()}
              style={styles.mapControlButton}
            >
              <Icon name="Search" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Audio mute"
              onPress={() => undefined}
              style={styles.mapControlButton}
            >
              <Icon name="Pause" size={20} color={colors.foreground} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Report hazard"
              onPress={() => undefined}
              style={styles.mapControlButton}
            >
              <Icon name="AlertCircle" size={20} color={colors.foreground} />
            </Pressable>
          </View>
        )}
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
        <View style={[styles.gpsRow, { bottom: 150 + insets.bottom }]}>
          <Icon name="Gps" size={14} color={colors.mutedForeground} />
          <Text style={styles.gpsMeta}>
            {`${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} · ±${Math.round(position.accuracyM)} m · ${Math.round(position.speedMs * 3.6)} km/h`}
          </Text>
        </View>
      )}
      <Text style={[styles.queueMeta, { bottom: 126 + insets.bottom }]}>
        {queueCount === 0 ? "Offline queue clear" : `${queueCount} position(s) waiting to sync`}
      </Text>
      {stopsPresented && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close stops"
          style={styles.scrim}
          onPress={() => setStopsPresented(false)}
        />
      )}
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
            onSelectStop={onSelectStop}
            onMoveStop={onMoveStop}
            onRequestAddStop={() => {
              setStopsPresented(false);
              onRequestAddStop();
            }}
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
  mapControls: { position: "absolute", right: spacing[4], gap: spacing[2], zIndex: 25 },
  activeMapControls: { flexDirection: "row" },
  navFloatingButtons: { position: "absolute", right: spacing[4], gap: spacing[2], zIndex: 25 },
  mapControlButton: {
    height: 44,
    width: 44,
    borderRadius: radii.full,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 6px 2px rgba(0, 0, 0, 0.15)",
  },
  stopModeActive: {
    backgroundColor: colors.destructive,
    borderColor: colors.destructive,
  },
  scrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(32, 33, 36, 0.45)",
    zIndex: 30,
  },
  toast: {
    position: "absolute",
    left: "50%",
    transform: [{ translateX: "-50%" }],
    backgroundColor: colors.card,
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
  gpsRow: {
    position: "absolute",
    left: spacing[4],
    alignItems: "center",
    gap: spacing[1],
  },
  gpsMeta: {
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
