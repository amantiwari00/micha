import { Platform } from "react-native";

// MichaCare theme tokens — mirrored from design_guidelines.json
export const colors = {
  surface: "#faf8f5",
  surfaceSecondary: "#ffffff",
  surfaceTertiary: "#f0eee9",
  onSurface: "#2c2c2c",
  onSurfaceSecondary: "#6b6b6b",
  gold: "#d4a574",
  goldDark: "#b8895a",
  goldLight: "#e8c98a",
  cream: "#faf8f5",
  border: "#e8c98a",
  divider: "#e6e0d5",
  error: "#b85a5a",
  success: "#7a9c78",
  glassTint: "rgba(255,255,255,0.55)",
  goldGlow: "rgba(212,165,116,0.35)",
};

export const fonts = {
  display: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" }) as string,
  body: Platform.select({ ios: "System", android: "sans-serif", default: "System" }) as string,
};

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 };
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, "2xl": 32, "3xl": 48 };
