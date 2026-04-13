import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { GameBottomSheet } from "@/components/bottom-sheet/GameBottomSheet";
import { InteractiveCityMap } from "@/components/map/InteractiveCityMap";
import { StatusChip } from "@/components/primitives/StatusChip";
import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { useAppStore, useVisibleGames } from "@/store/app-store";

export function HomeScreen() {
  const themeColors = useThemeColors();
  const games = useVisibleGames();
  const selectedGameId = useAppStore((state) => state.selectedGameId);
  const selectGame = useAppStore((state) => state.selectGame);
  const filters = useAppStore((state) => state.filters);
  const updateFilters = useAppStore((state) => state.updateFilters);
  const setTab = useAppStore((state) => state.setTab);
  const recenterToken = useAppStore((state) => state.recenterMapToken);
  const triggerRecenter = useAppStore((state) => state.triggerRecenter);
  const selectedGame = useMemo(() => games.find((game) => game.id === selectedGameId), [games, selectedGameId]);

  const quickCounts = {
    waiting: games.filter((game) => game.status === "waiting").length,
    ongoing: games.filter((game) => game.status === "ongoing").length,
    cancelled: games.filter((game) => game.status === "cancelled").length,
  };

  return (
    <View style={styles.container}>
      <InteractiveCityMap games={games} selectedGameId={selectedGame?.id ?? null} onSelectGame={selectGame} recenterToken={recenterToken} />

      <LinearGradient colors={themeColors.background === "#F4F7FB" ? ["rgba(244,247,251,0.96)", "rgba(244,247,251,0.0)"] : ["rgba(4,7,12,0.92)", "rgba(4,7,12,0.0)"]} style={styles.topFade} />
      <LinearGradient colors={themeColors.background === "#F4F7FB" ? ["rgba(244,247,251,0.0)", "rgba(244,247,251,0.72)"] : ["rgba(4,7,12,0.0)", "rgba(4,7,12,0.55)"]} style={styles.bottomFade} />

      <View style={styles.headerBlock}>
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: themeColors.blueBright }]}>CourtRun</Text>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>Pickup games, filtered to your level.</Text>
          <Text style={[styles.headerSubtext, { color: themeColors.textMuted }]}>Scan the city, lock onto the right pace, and join without the mismatch.</Text>
        </View>

        <View style={styles.topBar}>
          <View style={[styles.searchBar, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
            <Ionicons name="search-outline" size={18} color={themeColors.textMuted} />
            <TextInput
              value={filters.query}
              onChangeText={(query) => updateFilters({ query })}
              placeholder="Search courts, boroughs, or hosts"
              placeholderTextColor={themeColors.textSoft}
              style={[styles.searchInput, { color: themeColors.text }]}
            />
          </View>

          <Pressable style={[styles.filterButton, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]} onPress={() => setTab("games")}>
            <Ionicons name="options-outline" size={18} color={themeColors.text} />
          </Pressable>
        </View>

        <View style={styles.legend}>
          <StatusChip label={`Waiting ${quickCounts.waiting}`} tone="waiting" />
          <StatusChip label={`Live ${quickCounts.ongoing}`} tone="ongoing" />
          <StatusChip label={`Cancelled ${quickCounts.cancelled}`} tone="cancelled" />
        </View>
      </View>

      <View style={[styles.controlRail, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
        <Pressable style={[styles.controlButton, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]} onPress={triggerRecenter}>
          <Ionicons name="locate-outline" size={18} color={themeColors.text} />
        </Pressable>
        <Pressable style={[styles.controlButton, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]} onPress={() => updateFilters({ radiusMiles: Math.min(filters.radiusMiles + 2, 12) })}>
          <Ionicons name="add" size={18} color={themeColors.text} />
        </Pressable>
        <Pressable style={[styles.controlButton, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]} onPress={() => updateFilters({ radiusMiles: Math.max(filters.radiusMiles - 2, 2) })}>
          <Ionicons name="remove" size={18} color={themeColors.text} />
        </Pressable>
      </View>

      <View style={[styles.mapMeta, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
        <Text style={[styles.mapMetaLabel, { color: themeColors.textSoft }]}>Radius</Text>
        <Text style={[styles.mapMetaValue, { color: themeColors.text }]}>{filters.radiusMiles} mi</Text>
      </View>

      <GameBottomSheet game={selectedGame} onDismiss={() => selectGame(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topFade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 236,
  },
  bottomFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 220,
  },
  headerBlock: {
    position: "absolute",
    top: spacing.xl + 4,
    left: spacing.md,
    right: spacing.md,
    gap: spacing.sm,
  },
  topBar: {
    flexDirection: "row",
    gap: spacing.xs,
    alignItems: "center",
  },
  headerCopy: {
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  headerTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.8,
    maxWidth: 320,
  },
  headerSubtext: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
    maxWidth: 310,
  },
  searchBar: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(11,17,25,0.84)",
    borderWidth: 1,
    borderColor: colors.stroke,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.body,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(11,17,25,0.84)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  legend: {
    flexDirection: "row",
    gap: spacing.xs,
    flexWrap: "wrap",
  },
  controlRail: {
    position: "absolute",
    right: spacing.md,
    bottom: 178,
    gap: spacing.xs,
    padding: 6,
    borderRadius: radius.lg,
    backgroundColor: "rgba(11,17,25,0.76)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.022)",
    borderWidth: 1,
    borderColor: colors.stroke,
    alignItems: "center",
    justifyContent: "center",
  },
  mapMeta: {
    position: "absolute",
    left: spacing.md,
    bottom: 192,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: "rgba(11,17,25,0.76)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  mapMetaLabel: {
    color: colors.textSoft,
    fontSize: typography.tiny,
    textTransform: "uppercase",
  },
  mapMetaValue: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "700",
    marginTop: 3,
  },
});
