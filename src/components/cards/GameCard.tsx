import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { formatCompactTime } from "@/lib/formatting";
import { EnrichedGame } from "@/types/domain";
import { StatusChip } from "@/components/primitives/StatusChip";

export function GameCard({ game, onPress }: { game: EnrichedGame; onPress?: () => void }) {
  const themeColors = useThemeColors();
  const tone =
    game.matchState === "best-match"
      ? "best-match"
      : game.matchState === "ineligible"
        ? "ineligible"
        : game.matchState === "waitlist"
          ? "waitlist"
          : game.matchState === "full"
            ? "full"
            : game.matchState === "ongoing"
              ? "ongoing"
              : game.matchState === "cancelled"
                ? "cancelled"
                : "eligible";

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: themeColors.text }]}>{game.title}</Text>
          <Text style={[styles.meta, { color: themeColors.textMuted }]}>{game.courtName} · {game.distanceMiles} mi away</Text>
        </View>
        <StatusChip label={game.isBestMatch ? "Best Match" : game.matchState} tone={tone} />
      </View>

      <View style={styles.infoRow}>
        <Mini label="Time" value={formatCompactTime(game.startTime)} icon="time-outline" />
        <Mini label="Skill" value={`${game.minSkillTier}-${game.maxSkillTier}`} icon="flash-outline" />
        <Mini label="Open" value={String(game.spotsLeft)} icon="people-outline" />
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: themeColors.textMuted }]}>Host {game.hostReliability.toFixed(1)} reliability</Text>
        <Text style={[styles.fit, { color: themeColors.blueBright }]}>{game.isSaved ? "Saved · " : ""}{game.fitScore}% fit</Text>
      </View>
    </Pressable>
  );
}

function Mini({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  const themeColors = useThemeColors();
  return (
    <View style={[styles.mini, { backgroundColor: themeColors.surfaceSoft }]}>
      <Ionicons name={icon} size={13} color={themeColors.textSoft} />
      <View>
        <Text style={[styles.miniLabel, { color: themeColors.textSoft }]}>{label}</Text>
        <Text style={[styles.miniValue, { color: themeColors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.028)",
    borderWidth: 1,
    borderColor: colors.stroke,
    gap: 10,
  },
  pressed: {
    opacity: 0.82,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    marginTop: 4,
  },
  infoRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  mini: {
    flex: 1,
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,255,255,0.022)",
  },
  miniLabel: {
    color: colors.textSoft,
    fontSize: typography.tiny,
  },
  miniValue: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "700",
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 2,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: typography.meta,
  },
  fit: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
  },
});
