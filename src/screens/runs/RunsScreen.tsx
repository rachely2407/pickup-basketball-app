import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { GameCard } from "@/components/cards/GameCard";
import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { useAppStore, useRunsByUser } from "@/store/app-store";

type RunsMode = "joined" | "hosted";

export function RunsScreen() {
  const themeColors = useThemeColors();
  const [mode, setMode] = useState<RunsMode>("joined");
  const { joinedRuns, hostedRuns } = useRunsByUser();
  const selectGame = useAppStore((state) => state.selectGame);
  const setTab = useAppStore((state) => state.setTab);

  const runs = mode === "joined" ? joinedRuns : hostedRuns;

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.background }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.eyebrow, { color: themeColors.blueBright }]}>Your basketball schedule</Text>
      <Text style={[styles.title, { color: themeColors.text }]}>Joined and hosted runs</Text>

      <View style={[styles.segmented, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}>
        <Segment label={`Joined ${joinedRuns.length}`} active={mode === "joined"} onPress={() => setMode("joined")} themeColors={themeColors} />
        <Segment label={`Hosted ${hostedRuns.length}`} active={mode === "hosted"} onPress={() => setMode("hosted")} themeColors={themeColors} />
      </View>

      {runs.length ? (
        runs.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            onPress={() => {
              selectGame(game.id);
              setTab("home");
            }}
          />
        ))
      ) : (
        <View style={[styles.emptyState, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
          <Text style={[styles.emptyTitle, { color: themeColors.text }]}>{mode === "joined" ? "No joined runs yet" : "No hosted runs yet"}</Text>
          <Text style={[styles.emptyBody, { color: themeColors.textMuted }]}>
            {mode === "joined"
              ? "Join a run from the map or games list and it will appear here."
              : "Create a run and manage it from this tab."}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function Segment({ label, active, onPress, themeColors }: { label: string; active: boolean; onPress: () => void; themeColors: any }) {
  return (
    <Pressable onPress={onPress} style={[styles.segment, active && [styles.segmentActive, { backgroundColor: themeColors.backgroundMuted, borderColor: themeColors.blueBright }]]}>
      <Text style={[styles.segmentText, { color: themeColors.textMuted }, active && [styles.segmentTextActive, { color: themeColors.text }]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: 150,
    gap: spacing.sm,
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
    marginBottom: spacing.md,
    letterSpacing: -0.6,
  },
  segmented: {
    flexDirection: "row",
    gap: spacing.xs,
    padding: 4,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: colors.stroke,
    marginBottom: spacing.sm,
  },
  segment: {
    flex: 1,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentActive: {
    backgroundColor: "rgba(75,132,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(119,168,255,0.18)",
  },
  segmentText: {
    color: colors.textMuted,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  segmentTextActive: {
    color: colors.text,
  },
  emptyState: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: colors.stroke,
    marginTop: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "700",
  },
  emptyBody: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
