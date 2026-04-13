import React, { PropsWithChildren } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, StyleSheet, View } from "react-native";

import { colors, radius, shadows } from "@/constants/tokens";
import { useMobileShell } from "@/hooks/use-mobile-shell";
import { useThemeColors } from "@/hooks/use-theme-colors";

export function MobileShell({ children }: PropsWithChildren) {
  const { shellHeight, shellWidth, isWeb } = useMobileShell();
  const themeColors = useThemeColors();
  const gradientColors: [string, string, string] =
    themeColors.background === "#F4F7FB"
      ? ["#EEF3F9", "#F4F7FB", "#E9F0F8"]
      : ["#02060D", "#08111D", "#0B1524"];

  return (
    <LinearGradient colors={gradientColors} style={[styles.page, { backgroundColor: themeColors.background }]}>
      <View
        style={[
          styles.shell,
          { backgroundColor: themeColors.backgroundRaised },
          isWeb && {
            width: shellWidth,
            height: shellHeight,
            borderRadius: 34,
            overflow: "hidden",
            borderColor: themeColors.strokeStrong,
          },
        ]}
      >
        {children}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: Platform.OS === "web" ? 12 : 0,
  },
  shell: {
    flex: 1,
    width: "100%",
    backgroundColor: colors.background,
    ...Platform.select({
      web: {
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.07)",
        ...shadows.floating,
      },
      default: {},
    }),
  },
});
