import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../design/styles";
import { rideMapChromeStyles } from "./RideMapChrome.styles";
import type { QueuedPoint } from "../interfaces/offline";
import type { ToastKind } from "../interfaces/actionStatus";
import { Icon } from "./Icon";
const styles = StyleSheet.create(rideMapChromeStyles);

interface RideMapChromeProps {
  position: QueuedPoint | null;
  queueCount: number;
  actionStatus: string;
  actionStatusKind?: ToastKind;
  packStatus: string;
  error?: string;
}

/** Map status chrome only: transient action toast, GPS readout, and
 *  offline-queue meta. Route search/stops/preview live in the top
 *  RouteSearchPanel — there are no map-side drawer buttons. */
export function RideMapChrome({
  position,
  queueCount,
  actionStatus,
  actionStatusKind = "info",
  packStatus,
  error = "",
}: RideMapChromeProps) {
  const insets = useSafeAreaInsets();
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
      {toastMessage && (
        <View
          style={[
            styles.toast,
            actionStatusKind === "danger" && styles.toastDanger,
            actionStatusKind === "success" && styles.toastSuccess,
            { bottom: 204 + insets.bottom, opacity: toastVisible ? 1 : 0 },
          ]}
        >
          <Text style={[
            styles.toastText,
            actionStatusKind !== "info" && styles.toastTextOnColor,
          ]}>{toastMessage}</Text>
        </View>
      )}
      {position && (
        <View style={[styles.gpsRow, { bottom: 300 + insets.bottom }]}>
          <Icon name="Gps" size={14} color={colors.mutedForeground} />
          <Text style={styles.gpsMeta}>
            {`${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} · ±${Math.round(position.accuracyM)} m · ${Math.round(position.speedMs * 3.6)} km/h`}
          </Text>
        </View>
      )}
      <Text style={[styles.queueMeta, { bottom: 276 + insets.bottom }]}>
        {queueCount === 0 ? "Offline queue clear" : `${queueCount} position(s) waiting to sync`}
      </Text>
    </View>
  );
}
