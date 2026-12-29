/** Shared style helpers built on the GM3 tokens (tokens.ts).
 *  Every screen imports from here so color, type, radius and elevation
 *  stay consistent: Material 3 pill buttons, tonal surfaces, depth via
 *  boxShadow instead of borders. */

import { resolve } from "./tokens";
import { tokens } from "./tokens";

export const colors = {
  background: resolve.color("background"),
  foreground: resolve.color("foreground"),
  card: resolve.color("card"),
  cardForeground: resolve.color("cardForeground"),
  primary: resolve.color("primary"),
  primaryForeground: resolve.color("primaryForeground"),
  secondary: resolve.color("secondary"),
  secondaryForeground: resolve.color("secondaryForeground"),
  muted: resolve.color("muted"),
  mutedForeground: resolve.color("mutedForeground"),
  accent: resolve.color("accent"),
  accentForeground: resolve.color("accentForeground"),
  destructive: resolve.color("destructive"),
  destructiveForeground: resolve.color("destructiveForeground"),
  border: resolve.color("border"),
  input: resolve.color("input"),
  ring: resolve.color("ring"),
  overlay: resolve.color("overlay"),
  primaryContainer: resolve.color("primaryContainer"),
  onPrimaryContainer: resolve.color("onPrimaryContainer"),
  errorContainer: resolve.color("errorContainer"),
  onErrorContainer: resolve.color("onErrorContainer"),
  navTurn: resolve.color("navTurn"),
  navTurnNext: resolve.color("navTurnNext"),
  onNavTurnMuted: resolve.color("onNavTurnMuted"),
  success: resolve.color("success"),
} as const;

export const fontSizes = {
  xs: resolve.fontSize("xs"),
  sm: resolve.fontSize("sm"),
  base: resolve.fontSize("base"),
  lg: resolve.fontSize("lg"),
  xl: resolve.fontSize("xl"),
  "2xl": resolve.fontSize("2xl"),
  "3xl": resolve.fontSize("3xl"),
  "4xl": resolve.fontSize("4xl"),
} as const;

export const radii = {
  sm: resolve.radius("sm"),
  md: resolve.radius("md"),
  lg: resolve.radius("lg"),
  xl: resolve.radius("xl"),
  "2xl": resolve.radius("2xl"),
  full: resolve.radius("full"),
} as const;

export const spacing = {
  1: resolve.space(1),
  2: resolve.space(2),
  3: resolve.space(3),
  4: resolve.space(4),
  5: resolve.space(5),
  6: resolve.space(6),
  8: resolve.space(8),
} as const;

/** Base container style shared by every screen. */
export const screen = {
  flex: 1 as const,
  backgroundColor: colors.background,
} as const;

/** GM3 elevated card: tonal surface + shadow, no fake border. */
export const card = {
  backgroundColor: colors.card,
  borderRadius: radii.xl,
  overflow: "hidden" as const,
  boxShadow: tokens.shadow.md,
} as const;

/** Primary button: GM3 filled pill. */
export const buttonPrimary = {
  backgroundColor: colors.primary,
  borderRadius: radii.full,
  paddingVertical: 14,
  paddingHorizontal: 24,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  minHeight: 48,
} as const;

/** Secondary button: GM3 tonal surface, pill. */
export const buttonSecondary = {
  backgroundColor: colors.secondary,
  borderRadius: radii.full,
  paddingVertical: 14,
  paddingHorizontal: 24,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  minHeight: 48,
} as const;

/** Destructive button: GM3 error role, pill. */
export const buttonDestructive = {
  backgroundColor: colors.destructive,
  borderRadius: radii.full,
  paddingVertical: 14,
  paddingHorizontal: 24,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  minHeight: 48,
} as const;

/** Ripple / active state for buttons — pressed visual feedback. */
export const buttonPressed = {
  opacity: 0.7,
  transform: [{ scale: 0.96 }],
} as const;

/** Disabled overlay for any button. */
export const buttonDisabled = {
  opacity: 0.5,
} as const;

/** Button text style. */
export const buttonText = {
  color: colors.primaryForeground,
  fontSize: fontSizes.base,
  fontWeight: fontWeight("semibold"),
} as const;

export const buttonTextSecondary = {
  color: colors.secondaryForeground,
  fontSize: fontSizes.base,
  fontWeight: fontWeight("semibold"),
} as const;

export const buttonTextDestructive = {
  color: colors.destructiveForeground,
  fontSize: fontSizes.base,
  fontWeight: fontWeight("semibold"),
} as const;

/** Input: GM3 filled text field on surface container. */
export const input = {
  backgroundColor: colors.input,
  borderRadius: radii.lg,
  color: colors.foreground,
  fontSize: fontSizes.base,
  paddingHorizontal: 16,
  paddingVertical: 14,
} as const;

/** Label style matching my-ui Label. */
export const label = {
  color: colors.mutedForeground,
  fontSize: fontSizes.sm,
  fontWeight: fontWeight("medium"),
  marginBottom: 6,
} as const;

/** Title: GM3 headline small (24/32, Roboto regular, tight tracking). */
export const title = {
  color: colors.foreground,
  fontSize: fontSizes["2xl"],
  fontWeight: fontWeight("normal"),
  lineHeight: 32,
  letterSpacing: -0.01,
  fontFamily: tokens.font.sans,
} as const;

/** Body text style. */
export const body = {
  color: colors.foreground,
  fontSize: fontSizes.base,
} as const;

/** Muted text style. */
export const muted = {
  color: colors.mutedForeground,
  fontSize: fontSizes.sm,
} as const;

/** Error text style. */
export const error = {
  color: colors.destructive,
  fontSize: fontSizes.sm,
} as const;

function fontWeight(key: "normal" | "medium" | "semibold" | "bold") {
  const map = { normal: "400", medium: "500", semibold: "600", bold: "700" };
  return map[key];
}
