import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

/** Seconds of cancel window before an SOS is actually sent. */
const COUNTDOWN_SECONDS = 5;

/** Props for the SOS button. */
interface SosButtonProps {
  /** Called once the countdown finishes without being cancelled. */
  onSos: () => void;
}

/** SOS button: tap to start a 5-second cancel countdown, then sends. */
export function SosButton({ onSos }: SosButtonProps) {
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

  const counting = secondsLeft !== null;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        counting && styles.buttonCountdown,
      ]}
      onPress={() => {
        if (counting) {
          clearTimers();
          setSecondsLeft(null);
        } else {
          startCountdown();
        }
      }}
    >
      <Text style={styles.buttonText}>
        {counting ? `SOS in ${secondsLeft}s — tap to cancel` : "SOS"}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { backgroundColor: "#dc2626", borderRadius: 10, paddingVertical: 12, alignItems: "center", minHeight: 44 },
  buttonCountdown: { backgroundColor: "#b91c1c" },
  buttonText: { color: "#ffffff", fontSize: 16, fontWeight: "600" },
});
