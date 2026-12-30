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
    backgroundColor: colors.card,
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: radii.full,
    boxShadow: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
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
  routePanelWrap: {
    position: "absolute",
    left: spacing[3],
    right: spacing[3],
    zIndex: 30,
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
  navigationPanel: {
    position: "absolute",
    left: spacing[4],
    right: spacing[4],
    gap: spacing[2],
  },
  bottomStack: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "column",
    gap: spacing[3],
    paddingHorizontal: spacing[3],
  },
});
