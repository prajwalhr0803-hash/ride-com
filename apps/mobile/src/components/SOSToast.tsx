import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";
import { Icon } from "./Icon";

interface SOSToastProps {
  sosEvent: {
    userId: string;
    userName: string;
    lat: number;
    lng: number;
    triggeredAt: number;
  } | null;
  onDismiss: () => void;
}

/** Swipeable SOS alert toast — shows when any ride member triggers SOS.
 *  Swipe down to dismiss. Auto-dismisses after 30 seconds. */
export function SOSToast({ sosEvent, onDismiss }: SOSToastProps) {
  const [visible, setVisible] = useState(true);
  const pan = useRef(new Animated.ValueXY()).current;
  const { height } = Dimensions.get("window");

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event(
        [null, { dy: pan.y }],
        { useNativeDriver: false },
      ),
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) {
          Animated.timing(pan, {
            toValue: { x: 0, y: height },
            duration: 250,
            useNativeDriver: false,
          }).start(() => {
            setVisible(false);
            onDismiss();
          });
        } else {
          Animated.timing(pan, {
            toValue: { x: 0, y: 0 },
            duration: 250,
            useNativeDriver: false,
          }).start();
        }
      },
    }),
  ).current;

  useEffect(() => {
    if (!sosEvent) return;
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, 30_000);
    return () => clearTimeout(timer);
  }, [sosEvent, onDismiss]);

  if (!sosEvent) return null;

  const triggerTime = new Date(sosEvent.triggeredAt).toLocaleTimeString(
    undefined,
    { hour: "2-digit", minute: "2-digit" },
  );

  const translateY = pan.y.interpolate({
    inputRange: [0, height / 2],
    outputRange: [0, height / 2],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY }] },
        visible && { opacity: 1 },
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Icon name="AlertCircle" size={20} color={colors.destructiveForeground} />
          <Text style={styles.headerText}>SOS ALERT</Text>
        </View>
        <Text style={styles.fromText}>
          {sosEvent.userName} needs help
        </Text>
        <Text style={styles.timeText}>
          {triggerTime}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Dismiss SOS alert"
          onPress={() => {
            setVisible(false);
            onDismiss();
          }}
          style={styles.dismissButton}
        >
          <Text style={styles.dismissText}>Dismiss</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: spacing[6],
    left: spacing[4],
    right: spacing[4],
    zIndex: 100,
  },
  content: {
    backgroundColor: "rgba(196, 60, 46, 0.95)",
    borderRadius: radii.lg,
    padding: spacing[4],
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    borderWidth: 2,
    borderColor: colors.destructive,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[2],
    marginBottom: spacing[2],
  },
  headerText: {
    color: "#ffffff",
    fontSize: fontSizes.base,
    fontWeight: "700",
  },
  fromText: {
    color: "#ffe5e5",
    fontSize: fontSizes.lg,
    fontWeight: "700",
    marginBottom: spacing[2],
  },
  timeText: {
    color: "#ffe5e5",
    fontSize: fontSizes.sm,
    marginBottom: spacing[3],
  },
  dismissButton: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: radii.md,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[1],
  },
  dismissText: {
    color: "#ffffff",
    fontSize: fontSizes.sm,
    fontWeight: "600",
  },
});
