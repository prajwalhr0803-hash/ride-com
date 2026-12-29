/** Design tokens replicating Google Maps GM3 (UI_REFERENCE.md):
 *  dark Geo palette (surface #131314, primary #a8c7fa / #0b57d0,
 *  turn card #00654f), Roboto typescale, Material 3 pill radii.
 *  One dark theme — the app is used on the road at night/glare combined.
 *  Google Sans is proprietary and not bundled; Roboto is the Android
 *  system face Google Sans Text is metrically derived from. */

export const tokens = {
  /* Colors — GM3 dark sys roles from UI_REFERENCE.md §1 (GM3 Core/Geo) */
  color: {
    background: "#131314",
    foreground: "#e3e3e3",
    card: "#1e1f20",
    cardForeground: "#e3e3e3",
    primary: "#a8c7fa",
    primaryForeground: "#062e6f",
    secondary: "#282a2c",
    secondaryForeground: "#e3e3e3",
    muted: "#1b1b1b",
    mutedForeground: "#c4c7c5",
    accent: "#37393b",
    accentForeground: "#e3e3e3",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#444746",
    input: "#1e1f20",
    ring: "#a8c7fa",
    overlay: "rgba(32, 33, 36, 0.72)",
    primaryContainer: "#0842a0",
    onPrimaryContainer: "#d3e3fd",
    errorContainer: "#8c1d18",
    onErrorContainer: "#fff9dedc",
    navTurn: "#00654f",
    navTurnNext: "#00513e",
    onNavTurnMuted: "#ceead6",
    success: "#6dd58c",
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
    sm: "0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15)",
    md: "0 1px 2px rgba(0, 0, 0, 0.3), 0 2px 6px 2px rgba(0, 0, 0, 0.15)",
    lg: "0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px rgba(0, 0, 0, 0.3)",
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
