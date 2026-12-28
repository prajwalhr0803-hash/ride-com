/** Shared style helpers built on the my-ui design tokens.
 *  Every screen imports from here so colors, typography, radius and shadow
 *  stay consistent across the app. Ripple effect (active scale) applied to
 *  every interactive surface via `pressed` style. */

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

/** Card container matching my-ui Card (dark theme). */
export const card = {
  backgroundColor: colors.card,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radii.xl,
  overflow: "hidden" as const,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 2,
} as const;

/** Primary button style matching my-ui Button (default variant). */
export const buttonPrimary = {
  backgroundColor: colors.primary,
  borderRadius: radii.lg,
  paddingVertical: 14,
  paddingHorizontal: 16,
  alignItems: "center" as const,
  minHeight: 52,
} as const;

/** Secondary button style matching my-ui Button (outline variant). */
export const buttonSecondary = {
  backgroundColor: colors.secondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radii.lg,
  paddingVertical: 14,
  paddingHorizontal: 16,
  alignItems: "center" as const,
  minHeight: 52,
} as const;

/** Destructive button style matching my-ui Button (destructive variant). */
export const buttonDestructive = {
  backgroundColor: colors.destructive,
  borderRadius: radii.lg,
  paddingVertical: 14,
  paddingHorizontal: 16,
  alignItems: "center" as const,
  minHeight: 52,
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

/** Input style matching my-ui Input. */
export const input = {
  backgroundColor: colors.input,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radii.lg,
  color: colors.foreground,
  fontSize: fontSizes.base,
  paddingHorizontal: 12,
  paddingVertical: 10,
} as const;

/** Label style matching my-ui Label. */
export const label = {
  color: colors.mutedForeground,
  fontSize: fontSizes.sm,
  fontWeight: fontWeight("medium"),
  marginBottom: 6,
} as const;

/** Title style using my-ui heading typography. */
export const title = {
  color: colors.foreground,
  fontSize: fontSizes["2xl"],
  fontWeight: fontWeight("semibold"),
  letterSpacing: -0.02,
  fontFamily: tokens.font.heading,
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
