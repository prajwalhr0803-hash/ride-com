import { colors, fontSizes, radii, spacing } from "../design/styles";

export const routeSearchPanelStyles = {
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.xl,
    padding: spacing[3],
    gap: spacing[2],
    boxShadow: "0 4px 8px 3px rgba(60, 64, 67, 0.15), 0 1px 3px rgba(60, 64, 67, 0.3)",
  },
  collapsedRow: { flexDirection: "row" as const, alignItems: "center" as const, minHeight: 48, gap: spacing[2] },
  collapsedText: { flex: 1, color: colors.foreground, fontSize: fontSizes.base },
  headerRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[1] },
  backButton: {
    width: 44, height: 44, borderRadius: radii.full,
    alignItems: "center" as const, justifyContent: "center" as const,
  },
  searchInputWrap: {
    flex: 1, flexDirection: "row" as const, alignItems: "center" as const,
    backgroundColor: colors.input, borderRadius: radii.full, paddingHorizontal: spacing[2],
  },
  searchInput: { flex: 1, minHeight: 48, color: colors.foreground, fontSize: fontSizes.base },
  scroll: { maxHeight: 560 },
  scrollContent: { gap: spacing[2], paddingBottom: spacing[2] },
  sectionLabel: { color: colors.mutedForeground, fontSize: fontSizes.xs, fontWeight: "700" as const },
  waypointRow: {
    flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[2],
    minHeight: 44, borderRadius: radii.md, paddingHorizontal: spacing[2], paddingVertical: spacing[1],
  },
  waypointRowActive: { backgroundColor: colors.secondary },
  originDot: {
    width: 28, height: 28, borderRadius: radii.full, backgroundColor: colors.secondary,
    alignItems: "center" as const, justifyContent: "center" as const,
  },
  stopBadge: {
    width: 28, height: 28, borderRadius: radii.full,
    alignItems: "center" as const, justifyContent: "center" as const,
  },
  badgeText: { color: "#FFFFFF", fontSize: fontSizes.sm, fontWeight: "700" as const },
  rowMain: { flex: 1 },
  rowTitle: { color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "600" as const },
  rowSub: { color: colors.mutedForeground, fontSize: fontSizes.xs },
  iconButton: {
    width: 44, height: 44, borderRadius: radii.full,
    alignItems: "center" as const, justifyContent: "center" as const,
  },
  iconButtonDisabled: { opacity: 0.35 },
  addStopRow: {
    flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[2],
    minHeight: 44, borderRadius: radii.md, paddingHorizontal: spacing[2],
  },
  addStopText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" as const },
  editPanel: {
    gap: spacing[2], borderRadius: radii.md, backgroundColor: colors.secondary,
    padding: spacing[3], marginLeft: spacing[2],
  },
  fieldLabel: { color: colors.foreground, fontSize: fontSizes.xs, fontWeight: "700" as const },
  fieldInput: {
    minHeight: 44, borderRadius: radii.md, paddingHorizontal: spacing[3],
    color: colors.foreground, fontSize: fontSizes.base, backgroundColor: colors.card,
  },
  priorityRow: { flexDirection: "row" as const, gap: spacing[2] },
  priorityButton: {
    flex: 1, minHeight: 44, borderRadius: radii.md, borderWidth: 2, borderColor: colors.primary,
    alignItems: "center" as const, justifyContent: "center" as const,
  },
  priorityActive: { backgroundColor: colors.primary },
  priorityText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" as const },
  priorityTextActive: { color: colors.primaryForeground },
  confirmRow: { flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[2] },
  confirmText: { flex: 1, color: colors.foreground, fontSize: fontSizes.sm, fontWeight: "600" as const },
  smallButton: {
    minHeight: 44, borderRadius: radii.md, borderWidth: 2, borderColor: colors.primary,
    paddingHorizontal: spacing[3], alignItems: "center" as const, justifyContent: "center" as const,
  },
  smallButtonText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" as const },
  deleteButton: {
    minHeight: 44, borderRadius: radii.md, backgroundColor: colors.destructive,
    paddingHorizontal: spacing[3], alignItems: "center" as const, justifyContent: "center" as const,
  },
  deleteButtonText: { color: colors.destructiveForeground, fontSize: fontSizes.sm, fontWeight: "700" as const },
  resultRow: {
    flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[2],
    minHeight: 52, borderRadius: radii.md, paddingHorizontal: spacing[2], paddingVertical: spacing[1],
  },
  resultTextWrap: { flex: 1 },
  addedChip: {
    minHeight: 36, borderRadius: radii.full, borderWidth: 2, borderColor: "#047857",
    paddingHorizontal: spacing[3], alignItems: "center" as const, justifyContent: "center" as const,
  },
  addedChipText: { color: "#047857", fontSize: fontSizes.xs, fontWeight: "700" as const },
  statusText: { color: colors.mutedForeground, fontSize: fontSizes.sm, paddingHorizontal: spacing[2] },
  feedbackRow: { flexDirection: "row" as const, alignItems: "center" as const, justifyContent: "space-between" as const },
  pinRow: {
    flexDirection: "row" as const, alignItems: "center" as const, gap: spacing[2],
    minHeight: 44, borderRadius: radii.md, paddingHorizontal: spacing[2],
  },
  pinText: { color: colors.primary, fontSize: fontSizes.sm, fontWeight: "700" as const },
} as const;
