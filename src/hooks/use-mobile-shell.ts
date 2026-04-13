import { Platform, useWindowDimensions } from "react-native";

export function useMobileShell() {
  const { width, height } = useWindowDimensions();
  const shellWidth = Platform.OS === "web" ? Math.min(width - 24, 430) : width;
  const shellHeight = Platform.OS === "web" ? Math.min(height - 24, 932) : height;

  return {
    shellWidth,
    shellHeight,
    isWeb: Platform.OS === "web",
  };
}
