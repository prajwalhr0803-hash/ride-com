import { useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

const COUNTDOWN_SECONDS = 5;

interface SosButtonProps {
  onSos: () => void;
  counting?: boolean;
  secondsLeft?: number | null;
  style?: StyleProp<ViewStyle>;
}

/** Starts a cancellable five-second countdown before sending an SOS. */
export function SosButton({
  onSos,
  counting: propCounting,
  secondsLeft: propSecondsLeft,
  style,
}: SosButtonProps) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const sendTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tickTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onSosRef = useRef(onSos);
  onSosRef.current = onSos;

  const clearTimers = () => {
    if (sendTimerRef.current) clearTimeout(sendTimerRef.current);
    if (tickTimerRef.current) clearInterval(tickTimerRef.current);
    sendTimerRef.current = null;
    tickTimerRef.current = null;
  };

  useEffect(() => clearTimers, []);

  const startCountdown = () => {
    setSecondsLeft(COUNTDOWN_SECONDS);
    sendTimerRef.current = setTimeout(() => {
      clearTimers();
      setSecondsLeft(null);
      onSosRef.current();
    }, COUNTDOWN_SECONDS * 1000);
    tickTimerRef.current = setInterval(
      () => setSecondsLeft((s) => (s === null ? s : Math.max(0, s - 1))),
      1000,
    );
  };

  const stopCountdown = () => {
    clearTimers();
    setSecondsLeft(null);
  };

  const controlled = propCounting !== undefined || propSecondsLeft !== undefined;
  const isCounting = controlled ? propCounting! : secondsLeft !== null;
  const displaySeconds = controlled ? propSecondsLeft! : secondsLeft;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={isCounting ? `Cancel SOS in ${displaySeconds} seconds` : "SOS"}
      accessibilityState={{ busy: isCounting }}
      style={[
        styles.button,
        isCounting && styles.counting,
        style,
      ]}
      activeOpacity={0.8}
      onPress={() => {
        if (isCounting) {
          stopCountdown();
        } else {
          startCountdown();
        }
      }}
    >
      <View style={styles.labelContainer}>
        <Icon name="AlertCircle" size={16} color={colors.destructiveForeground} />
        <Text style={styles.label}>
          {isCounting ? `SOS in ${displaySeconds}s` : "SOS"}
        </Text>
        {isCounting && (
          <Text style={styles.cancelHint}>tap to cancel</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.destructive,
    borderRadius: radii.lg,
    paddingVertical: spacing[2],
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    minWidth: 72,
    borderWidth: 1,
    borderColor: colors.destructive,
  },
  counting: {
    backgroundColor: colors.destructive,
    opacity: 0.8,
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
  cancelHint: {
    color: colors.destructiveForeground,
    fontSize: fontSizes.xs,
    marginTop: spacing[1],
  },
});
