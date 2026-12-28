/** Design tokens extracted from @prajwalraopersonal/my-ui (dark theme).
 *  Single source of truth for color, typography, radius and shadow across
 *  all RideCom mobile screens. Keeps the app consistent with the web design
 *  system without importing web-only components into React Native. */

export const tokens = {
  /* Colors (my-ui dark theme CSS variables) */
  color: {
    background: "#0e1013",
    foreground: "#f4f5f7",
    card: "#171a1f",
    cardForeground: "#f4f5f7",
    primary: "#2438e0",
    primaryForeground: "#131519",
    secondary: "#22262e",
    secondaryForeground: "#f4f5f7",
    muted: "#22262e",
    mutedForeground: "#a6adb5",
    accent: "#282f3a",
    accentForeground: "#f4f5f7",
    destructive: "#ff7a59",
    destructiveForeground: "#ffffff",
    border: "rgba(244, 245, 247, 0.16)",
    input: "rgba(244, 245, 247, 0.26)",
    ring: "#7d8cff",
    overlay: "rgba(0, 0, 0, 0.60)",
  },
  /* Typography (my-ui: Geist Variable sans, Georgia heading) */
  font: {
    sans: "'Geist Variable', sans-serif",
    heading: 'Georgia, "Times New Roman", serif',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    "2xl": 24,
    "3xl": 30,
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
  lineHeight: {
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
  },
  letterSpacing: {
    tight: -0.02,
    normal: 0,
  },
  /* Radius (my-ui: --radius = 0.5rem, scaled variants) */
  radius: {
    sm: 4,
    md: 6,
    lg: 8,
    xl: 10,
    "2xl": 12,
    full: 9999,
  },
  /* Spacing (8px grid) */
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    8: 32,
  },
  /* Shadows (my-ui dark theme) */
  shadow: {
    sm: "0 1px 2px rgba(19, 21, 25, 0.05)",
    md: "0 2px 4px rgba(19, 21, 25, 0.06), 0 10px 28px -8px rgba(19, 21, 25, 0.16)",
    lg: "0 4px 8px rgba(19, 21, 25, 0.06), 0 16px 40px -8px rgba(19, 21, 25, 0.22)",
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
