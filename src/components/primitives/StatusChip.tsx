import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";

export function StatusChip({ label, tone }: { label: string; tone: "waiting" | "ongoing" | "cancelled" | "eligible" | "best-match" | "ineligible" | "full" | "waitlist" }) {
  const themeColors = useThemeColors();
  const palette = {
    waiting: { bg: "rgba(75,132,255,0.14)", text: themeColors.blueBright },
    ongoing: { bg: "rgba(62,213,152,0.14)", text: themeColors.green },
    cancelled: { bg: "rgba(255,97,93,0.14)", text: themeColors.red },
    eligible: { bg: "rgba(62,213,152,0.14)", text: themeColors.green },
    "best-match": { bg: "rgba(141,180,255,0.16)", text: themeColors.blueBright },
    ineligible: { bg: "rgba(243,166,74,0.14)", text: themeColors.amber },
    full: { bg: "rgba(169,179,195,0.12)", text: themeColors.textMuted },
    waitlist: { bg: "rgba(124,58,237,0.16)", text: "#B9A4FF" },
  } as const;
  const style = palette[tone];

  return (
    <View style={[styles.chip, { backgroundColor: style.bg }]}>
      <Text style={[styles.label, { color: style.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  label: {
    fontSize: typography.tiny,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
});
