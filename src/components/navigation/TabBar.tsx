import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { TabId } from "@/types/domain";

const tabs: { id: TabId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "home", label: "Home", icon: "map-outline" },
  { id: "games", label: "Games", icon: "basketball-outline" },
  { id: "runs", label: "Runs", icon: "calendar-outline" },
  { id: "create", label: "Create", icon: "add-circle-outline" },
  { id: "ratings", label: "Ratings", icon: "star-outline" },
  { id: "profile", label: "Profile", icon: "person-outline" },
];

export function TabBar({ activeTab, onChange }: { activeTab: TabId; onChange: (tab: TabId) => void }) {
  const themeColors = useThemeColors();

  return (
    <BlurView intensity={42} tint={themeColors.background === "#F4F7FB" ? "light" : "dark"} style={[styles.wrap, { borderColor: themeColors.stroke, backgroundColor: themeColors.background === "#F4F7FB" ? "rgba(255,255,255,0.84)" : "rgba(9,13,20,0.78)" }]}>
      <View style={styles.row}>
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <Pressable key={tab.id} onPress={() => onChange(tab.id)} style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
              <View style={[styles.iconWrap, active && styles.iconWrapActive, active && { backgroundColor: themeColors.background === "#F4F7FB" ? "rgba(72,123,238,0.14)" : "rgba(75,132,255,0.18)" }]}>
                <Ionicons name={tab.icon} size={18} color={active ? themeColors.text : themeColors.textMuted} />
              </View>
              <Text style={[styles.label, { color: themeColors.textMuted }, active && { color: themeColors.text }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(9,13,20,0.78)",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  item: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
  },
  itemPressed: {
    opacity: 0.74,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  iconWrapActive: {
    backgroundColor: "rgba(75,132,255,0.18)",
  },
  label: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: "600",
  },
});
