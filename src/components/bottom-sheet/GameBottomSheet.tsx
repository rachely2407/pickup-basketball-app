import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, shadows, spacing, typography } from "@/constants/tokens";
import { formatTimeRange } from "@/lib/formatting";
import { EnrichedGame } from "@/types/domain";
import { getUserById, useAppStore } from "@/store/app-store";
import { StatusChip } from "@/components/primitives/StatusChip";

export function GameBottomSheet({ game, onDismiss }: { game: EnrichedGame | undefined; onDismiss: () => void }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const collapsedTop = Math.max(height * 0.56, 360);
  const expandedTop = Math.max(insets.top + 10, 20);
  const translateY = useRef(new Animated.Value(collapsedTop)).current;
  const [expanded, setExpanded] = useState(false);
  const joinGame = useAppStore((state) => state.joinGame);
  const toggleSavedGame = useAppStore((state) => state.toggleSavedGame);
  const shareGame = useAppStore((state) => state.shareGame);
  const openProfile = useAppStore((state) => state.openProfile);
  const joinMessage = useAppStore((state) => state.joinMessage);
  const gameId = game?.id;

  const host = useMemo(() => (game ? getUserById(game.hostUserId) : null), [game]);

  useEffect(() => {
    if (!game) {
      return;
    }
    Animated.spring(translateY, {
      toValue: expanded ? expandedTop : collapsedTop,
      useNativeDriver: false,
      friction: 8,
      tension: 70,
    }).start();
  }, [expanded, gameId, translateY, expandedTop, collapsedTop]);

  useEffect(() => {
    if (!game) {
      return;
    }
    setExpanded(false);
    translateY.setValue(collapsedTop);
  }, [collapsedTop, gameId, translateY]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 8,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy < -24) {
            setExpanded(true);
          }
          if (gesture.dy > 36 && expanded) {
            setExpanded(false);
          } else if (gesture.dy > 70 && !expanded) {
            onDismiss();
          }
        },
      }),
    [expanded, onDismiss]
  );

  if (!game || !host) {
    return null;
  }

  const stateLabel =
    game.matchState === "best-match"
      ? "Best Match"
      : game.matchState === "eligible"
        ? "Eligible"
        : game.matchState === "ineligible"
          ? "Locked"
          : game.matchState === "waitlist"
            ? "Waitlist"
            : game.matchState === "full"
              ? "Full"
              : game.matchState === "ongoing"
                ? "Ongoing"
                : "Cancelled";

  return (
    <Animated.View style={[styles.wrap, { top: translateY }]} {...panResponder.panHandlers}>
      <BlurView intensity={42} tint="dark" style={styles.sheet}>
        <Pressable style={styles.handleRow} onPress={() => setExpanded((value) => !value)}>
          <View style={styles.handle} />
        </Pressable>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <View style={styles.heroRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{game.title}</Text>
              <Text style={styles.meta}>{game.courtName} · {formatTimeRange(game.startTime, game.endTime)}</Text>
            </View>
            <Pressable onPress={onDismiss} style={styles.closeButton}>
              <Ionicons name="close" size={16} color={colors.textMuted} />
            </Pressable>
          </View>

          <View style={styles.stateRow}>
            <StatusChip label={stateLabel} tone={game.matchState} />
            <Text style={styles.stateText}>{game.eligibilityReason}</Text>
          </View>

          <View style={styles.grid}>
            <Metric label="Skill" value={`${game.minSkillTier}-${game.maxSkillTier}`} />
            <Metric label="Format" value={game.format} />
            <Metric label="Spots left" value={String(game.spotsLeft)} />
            <Metric label="Fit score" value={`${game.fitScore}%`} highlight />
          </View>

          <Pressable style={styles.hostRow} onPress={() => openProfile(host.id)}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{host.avatar}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.hostName}>{host.fullName}</Text>
              <Text style={styles.hostMeta}>Host · {host.reliabilityRating.toFixed(1)} reliability · {host.gamesPlayed} games</Text>
            </View>
            <View style={styles.hostBadge}>
              <Ionicons name="shield-checkmark" size={14} color={colors.blueBright} />
              <Text style={styles.hostBadgeText}>Trusted</Text>
            </View>
          </Pressable>

          <View style={styles.ctaRow}>
            <Pressable style={[styles.primaryButton, game.matchState === "ineligible" && styles.disabledButton]} onPress={() => joinGame(game.id)}>
              <Text style={styles.primaryButtonText}>
                {game.hasJoined ? "Joined" : game.matchState === "waitlist" ? "Join Waitlist" : game.matchState === "ineligible" ? "Locked" : "Join Run"}
              </Text>
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => toggleSavedGame(game.id)}>
              <Ionicons name={game.isSaved ? "bookmark" : "bookmark-outline"} size={18} color={colors.text} />
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => shareGame(game.id)}>
              <Ionicons name="share-social-outline" size={18} color={colors.text} />
            </Pressable>
          </View>

          {joinMessage ? <Text style={styles.inlineMessage}>{joinMessage}</Text> : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Run notes</Text>
            <Text style={styles.sectionBody}>{game.notes}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Joined players</Text>
            <View style={styles.playerStack}>
              {[host, ...game.joinedPlayerIds.slice(0, 5).map((id) => getUserById(id))].map((player) => (
                <Pressable key={`${game.id}-${player.id}`} style={styles.playerCard} onPress={() => openProfile(player.id)}>
                  <View style={styles.playerAvatarSmall}>
                    <Text style={styles.playerAvatarText}>{player.avatar}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.playerName}>{player.fullName}</Text>
                    <Text style={styles.playerMeta}>{player.skillTier} · {player.preferredPosition}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color={colors.textSoft} />
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </BlurView>
    </Animated.View>
  );
}

function Metric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={[styles.metric, highlight && styles.metricHighlight]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, highlight && { color: colors.blueBright }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    flex: 1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: "hidden",
    borderTopWidth: 1,
    borderColor: colors.strokeStrong,
    backgroundColor: "rgba(10,15,22,0.94)",
    ...shadows.floating,
  },
  handleRow: {
    alignItems: "center",
    paddingTop: spacing.xs,
    paddingBottom: 2,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: 220,
    gap: 14,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  title: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    marginTop: 4,
  },
  stateRow: {
    gap: 8,
  },
  stateText: {
    color: colors.textSoft,
    fontSize: typography.meta,
    lineHeight: 18,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  metric: {
    width: "48%",
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: "rgba(255,255,255,0.022)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  metricHighlight: {
    backgroundColor: "rgba(59,130,246,0.10)",
    borderColor: "rgba(119,168,255,0.18)",
  },
  metricLabel: {
    color: colors.textSoft,
    fontSize: typography.tiny,
    textTransform: "uppercase",
  },
  metricValue: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "700",
    marginTop: 6,
  },
  hostRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: "rgba(255,255,255,0.022)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(79,140,255,0.18)",
  },
  avatarText: {
    color: colors.text,
    fontWeight: "800",
  },
  hostName: {
    color: colors.text,
    fontWeight: "700",
    fontSize: typography.body,
  },
  hostMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    marginTop: 3,
  },
  hostBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  hostBadgeText: {
    color: colors.blueBright,
    fontWeight: "700",
    fontSize: typography.meta,
  },
  ctaRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  primaryButton: {
    flex: 1,
    height: 52,
    borderRadius: radius.lg,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    backgroundColor: colors.slate,
  },
  primaryButtonText: {
    color: colors.white,
    fontWeight: "800",
    fontSize: typography.body,
  },
  iconButton: {
    width: 50,
    height: 50,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.strokeStrong,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.03)",
  },
  inlineMessage: {
    color: colors.green,
    fontSize: typography.meta,
    fontWeight: "600",
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    color: colors.text,
    fontWeight: "700",
    fontSize: typography.body,
  },
  sectionBody: {
    color: colors.textMuted,
    lineHeight: 20,
    fontSize: typography.body,
  },
  playerStack: {
    gap: spacing.xs,
  },
  playerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  playerAvatarSmall: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  playerAvatarText: {
    color: colors.text,
    fontWeight: "800",
    fontSize: typography.meta,
  },
  playerName: {
    color: colors.text,
    fontWeight: "600",
    fontSize: typography.body,
  },
  playerMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
  },
});
