import React from "react";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { MobileShell } from "@/components/app-shell/MobileShell";
import { CourtRunApp } from "@/CourtRunApp";
import { useThemeColors } from "@/hooks/use-theme-colors";

export default function App() {
  const [fontsLoaded] = useFonts(Ionicons.font);
  const themeColors = useThemeColors();

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={themeColors.background === "#F4F7FB" ? "dark" : "light"} />
      <MobileShell>
        <CourtRunApp />
      </MobileShell>
    </SafeAreaProvider>
  );
}
