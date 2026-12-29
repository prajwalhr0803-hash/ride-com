/** Design tokens replicating Google Maps GM3 light (UI_REFERENCE.md):
 *  white surface, #0b57d0 primary, #f0f4f9 surface container,
 *  turn card #00654f, Roboto typescale, Material 3 pill radii.
 *  Google Sans is proprietary and not bundled; Roboto is the Android
 *  system face Google Sans Text is metrically derived from. */

export const tokens = {
  /* Colors — GM3 light sys roles from UI_REFERENCE.md §1 (GM3 Core/Geo) */
  color: {
    background: "#ffffff",
    foreground: "#1f1f1f",
    card: "#ffffff",
    cardForeground: "#1f1f1f",
    primary: "#0b57d0",
    primaryForeground: "#ffffff",
    secondary: "#e9eef6",
    secondaryForeground: "#1f1f1f",
    muted: "#f0f4f9",
    mutedForeground: "#444746",
    accent: "#dde3ea",
    accentForeground: "#1f1f1f",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#c4c7c5",
    input: "#f0f4f9",
    ring: "#0b57d0",
    overlay: "rgba(32, 33, 36, 0.55)",
    primaryContainer: "#d3e3fd",
    onPrimaryContainer: "#041e49",
    errorContainer: "#f9dedc",
    onErrorContainer: "#410e0b",
    navTurn: "#00654f",
    navTurnNext: "#00513e",
    onNavTurnMuted: "#ceead6",
    success: "#146c2e",
  },
  /* Typography — GM3/Geo typescale: Roboto at 12/14/16/20/24/32/36 */
  font: {
    sans: "Roboto",
    heading: "Roboto",
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 32,
    "4xl": 36,
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
  lineHeight: {
    tight: 1.2,
    snug: 1.33,
    normal: 1.5,
    relaxed: 1.6,
  },
  letterSpacing: {
    tight: -0.01,
    normal: 0,
  },
  /* Radius — Material 3: pill buttons, 28dp sheets/cards */
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    xl: 28,
    "2xl": 32,
    full: 9999,
  },
  /* Spacing (8px grid, unchanged) */
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
  },
  /* Elevation — GM3 tonal surfaces; depth via boxShadow, not borders */
  shadow: {
    sm: "0 1px 2px rgba(60, 64, 67, 0.3), 0 1px 3px 1px rgba(60, 64, 67, 0.15)",
    md: "0 1px 2px rgba(60, 64, 67, 0.3), 0 2px 6px 2px rgba(60, 64, 67, 0.15)",
    lg: "0 4px 8px 3px rgba(60, 64, 67, 0.15), 0 1px 3px rgba(60, 64, 67, 0.3)",
  },
} as const;

export type ColorKey = keyof typeof tokens.color;
export type FontSizeKey = keyof typeof tokens.fontSize;
export type RadiusKey = keyof typeof tokens.radius;
export type SpaceKey = keyof typeof tokens.space;

/** Resolve a token key to its value. */
export const resolve = {
  color: (key: ColorKey) => tokens.color[key],
  fontSize: (key: FontSizeKey) => tokens.fontSize[key],
  radius: (key: RadiusKey) => tokens.radius[key],
  space: (key: SpaceKey) => tokens.space[key],
};
