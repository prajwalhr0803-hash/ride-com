import { colors, fontSizes, radii, spacing } from "../design/styles";

export const rideMapChromeStyles = {
  root: { position: "absolute" as const, top: 0, left: 0, right: 0, bottom: 0 },
  toast: {
    position: "absolute" as const,
    left: "50%",
    transform: [{ translateX: "-50%" }],
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    minHeight: 44,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.3)",
    zIndex: 40,
  },
  toastText: {
    color: colors.foreground,
    fontSize: fontSizes.sm,
    fontWeight: "600" as const,
    textAlign: "center" as const,
  },
  toastSuccess: { backgroundColor: colors.success },
  toastDanger: { backgroundColor: colors.destructive },
  toastTextOnColor: { color: colors.primaryForeground },
  gpsRow: {
    position: "absolute" as const,
    left: spacing[4],
    alignItems: "center" as const,
    gap: spacing[1],
  },
  gpsMeta: { color: colors.mutedForeground, fontSize: fontSizes.xs },
  queueMeta: {
    position: "absolute" as const,
    left: spacing[4],
    color: colors.mutedForeground,
    fontSize: fontSizes.xs,
  },
} as const;
