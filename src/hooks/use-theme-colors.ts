import { Appearance } from "react-native";

import { darkColors, lightColors } from "@/constants/tokens";
import { useAppStore } from "@/store/app-store";

export function useThemeColors() {
  const theme = useAppStore((state) => state.settings.theme);
  const systemScheme = Appearance.getColorScheme();

  if (theme === "light") {
    return lightColors;
  }

  if (theme === "system") {
    return systemScheme === "light" ? lightColors : darkColors;
  }

  return darkColors;
}
