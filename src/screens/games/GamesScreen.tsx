import React, { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { GameCard } from "@/components/cards/GameCard";
import { SectionHeader } from "@/components/primitives/SectionHeader";
import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { useAppStore, useVisibleGames } from "@/store/app-store";
import { Filters } from "@/types/domain";

const filterOptions: Array<{ key: keyof Filters; value: Filters[keyof Filters]; label: string }> = [
  { key: "sort", value: "best-match", label: "Best match" },
  { key: "sort", value: "nearest", label: "Nearest" },
  { key: "sort", value: "soonest", label: "Soonest" },
  { key: "sort", value: "most-spots", label: "Most spots" },
  { key: "status", value: "waiting", label: "Waiting" },
  { key: "status", value: "ongoing", label: "Ongoing" },
  { key: "format", value: "3v3", label: "3v3" },
  { key: "format", value: "5v5", label: "5v5" },
];

export function GamesScreen() {
  const themeColors = useThemeColors();
  const [open, setOpen] = useState(false);
  const games = useVisibleGames();
  const updateFilters = useAppStore((state) => state.updateFilters);
  const filters = useAppStore((state) => state.filters);
  const setTab = useAppStore((state) => state.setTab);
  const selectGame = useAppStore((state) => state.selectGame);

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: themeColors.blueBright }]}>Games</Text>
          <Text style={[styles.title, { color: themeColors.text }]}>Find the right run</Text>
        </View>
        <Pressable style={[styles.filterButton, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]} onPress={() => setOpen(true)}>
          <Ionicons name="options-outline" size={18} color={themeColors.text} />
        </Pressable>
      </View>

      <View style={[styles.searchBar, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}>
        <Ionicons name="search-outline" size={16} color={themeColors.textMuted} />
        <TextInput
          value={filters.query}
          onChangeText={(query) => updateFilters({ query })}
          placeholder="Search runs, courts, hosts"
          placeholderTextColor={themeColors.textSoft}
          style={[styles.searchInput, { color: themeColors.text }]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SectionHeader title={`${games.length} live options`} action={`${filters.sort.replace("-", " ")}`} />
        {games.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            onPress={() => {
              selectGame(game.id);
              setTab("home");
            }}
          />
        ))}
      </ScrollView>

      <Modal transparent visible={open} animationType="slide">
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            <Text style={[styles.sheetTitle, { color: themeColors.text }]}>Filters & sort</Text>
            <View style={styles.chips}>
              {filterOptions.map((item) => (
                <Pressable
                  key={`${item.key}-${String(item.value)}`}
                  onPress={() => updateFilters({ [item.key]: item.value } as Partial<Filters>)}
                  style={[styles.chip, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}
                >
                  <Text style={[styles.chipText, { color: themeColors.text }]}>{item.label}</Text>
                </Pressable>
              ))}
              <Pressable onPress={() => updateFilters({ showEligibleOnly: !filters.showEligibleOnly })} style={[[styles.chip, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }], filters.showEligibleOnly && [styles.chipActive, { backgroundColor: themeColors.backgroundMuted, borderColor: themeColors.blueBright }]]}>
                <Text style={[styles.chipText, { color: themeColors.text }]}>Eligible only</Text>
              </Pressable>
              <Pressable onPress={() => updateFilters({ radiusMiles: filters.radiusMiles === 8 ? 4 : 8 })} style={[styles.chip, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}>
                <Text style={[styles.chipText, { color: themeColors.text }]}>{filters.radiusMiles} mi radius</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eyebrow: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "800",
    marginTop: 6,
    letterSpacing: -0.6,
  },
  filterButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: 160,
    gap: 10,
  },
  searchBar: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: colors.stroke,
    paddingHorizontal: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.body,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.sheetBackdrop,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.backgroundRaised,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "800",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  chipActive: {
    backgroundColor: "rgba(37,99,235,0.2)",
    borderColor: "rgba(79,140,255,0.18)",
  },
  chipText: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "600",
  },
});
