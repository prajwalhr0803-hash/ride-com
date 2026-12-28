import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

/**
 * Minimal icon component using Unicode glyphs instead of lucide-react-native,
 * which requires react-native-svg (not available in this dev build).
 * One responsibility: render a single icon glyph at a given size/color.
 */
export type IconName =
  | "User"
  | "Key"
  | "MapPin"
  | "Play"
  | "StopCircle"
  | "Download"
  | "LogOut"
  | "AlertCircle"
  | "ChevronRight"
  | "Fuel"
  | "Wine"
  | "Bed";

const GLYPHS: Record<IconName, string> = {
  User: "👤",
  Key: "🔑",
  MapPin: "📍",
  Play: "▶",
  StopCircle: "⏹",
  Download: "⬇",
  LogOut: "🚪",
  AlertCircle: "⚠",
  ChevronRight: "›",
  Fuel: "⛽",
  Wine: "🍷",
  Bed: "🛏️",
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color }: IconProps): ReactNode {
  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Text style={[styles.glyph, { fontSize: size, color }]}>{GLYPHS[name]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  glyph: {
    textAlign: "center",
    lineHeight: 24,
  },
});
