export const darkColors = {
  background: "#04060A",
  backgroundRaised: "#0B1119",
  backgroundMuted: "#0F1621",
  surface: "rgba(13, 19, 28, 0.92)",
  surfaceStrong: "#131B27",
  surfaceSoft: "#171F2A",
  stroke: "rgba(255,255,255,0.05)",
  strokeStrong: "rgba(255,255,255,0.10)",
  text: "#F5F7FA",
  textMuted: "#A9B3C3",
  textSoft: "#748197",
  red: "#FF615D",
  redDeep: "#D64545",
  blue: "#4B84FF",
  blueBright: "#8DB4FF",
  green: "#3ED598",
  amber: "#F3A64A",
  purple: "#7C3AED",
  slate: "#2A3647",
  white: "#FFFFFF",
  waiting: "#6B93FF",
  ongoing: "#3ED598",
  cancelled: "#FF7470",
  bestMatch: "#8DB4FF",
  eligible: "#3ED598",
  ineligible: "#F4A340",
  sheetBackdrop: "rgba(2,5,8,0.6)",
};

export const lightColors = {
  background: "#F4F7FB",
  backgroundRaised: "#FFFFFF",
  backgroundMuted: "#E8EEF6",
  surface: "rgba(255,255,255,0.96)",
  surfaceStrong: "#F8FAFD",
  surfaceSoft: "#EEF3F9",
  stroke: "rgba(15,23,42,0.08)",
  strokeStrong: "rgba(15,23,42,0.14)",
  text: "#0B1220",
  textMuted: "#5E6B82",
  textSoft: "#7C899F",
  red: "#F45A54",
  redDeep: "#D53E39",
  blue: "#487BEE",
  blueBright: "#316BEB",
  green: "#1FA971",
  amber: "#D98A1E",
  purple: "#7C3AED",
  slate: "#C8D2E1",
  white: "#FFFFFF",
  waiting: "#487BEE",
  ongoing: "#1FA971",
  cancelled: "#F45A54",
  bestMatch: "#316BEB",
  eligible: "#1FA971",
  ineligible: "#D98A1E",
  sheetBackdrop: "rgba(20,24,34,0.22)",
};

export const colors = darkColors;

export type ThemeColors = typeof darkColors;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
};

export const typography = {
  display: 32,
  title: 26,
  heading: 19,
  body: 15,
  meta: 12,
  tiny: 11,
};

export const shadows = {
  floating: {
    shadowColor: "#000000",
    shadowOpacity: 0.24,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  card: {
    shadowColor: "#000000",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
};

export const mapBounds = {
  width: 900,
  height: 1100,
};
