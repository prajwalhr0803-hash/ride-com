import { StyleSheet } from "react-native";
import { colors, fontSizes, radii, spacing } from "../design/styles";

export const mainViewStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  systemBarArea: { flexShrink: 0, backgroundColor: colors.background },
  content: { flex: 1, position: "relative" },
  rideBanner: {
    position: "absolute",
    left: spacing[4],
    zIndex: 30,
  },
  rideBannerText: {
    color: colors.foreground,
    fontSize: fontSizes.base,
    fontWeight: "600",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radii.full,
  },
  guidance: {
    position: "absolute",
    top: spacing[2],
    left: spacing[4],
    right: spacing[4],
  },
  routePanel: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
  },
  navigationMessage: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    color: colors.foreground,
    backgroundColor: colors.card,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radii.md,
    overflow: "hidden",
    fontSize: fontSizes.xs,
  },
});
