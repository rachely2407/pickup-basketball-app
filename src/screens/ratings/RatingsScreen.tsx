import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { formatTimeRange } from "@/lib/formatting";
import { getUserById, useAppStore } from "@/store/app-store";
import { PendingRating, RatingTag } from "@/types/domain";

const tagOptions: RatingTag[] = ["great teammate", "ball hog", "good defense", "friendly", "showed up late", "no-show"];
const sliderKeys = [
  { key: "skill", label: "Skill" },
  { key: "sportsmanship", label: "Sportsmanship" },
  { key: "personality", label: "Personality" },
  { key: "teamPlay", label: "Team play" },
  { key: "reliability", label: "Reliability" },
] as const;

type SliderKey = (typeof sliderKeys)[number]["key"];
type DraftState = Record<SliderKey, number>;

const initialDraft: DraftState = {
  skill: 0,
  sportsmanship: 0,
  personality: 0,
  teamPlay: 0,
  reliability: 0,
};

export function RatingsScreen() {
  const themeColors = useThemeColors();
  const pendingRatings = useAppStore((state) => state.pendingRatings);
  const ratingHistory = useAppStore((state) => state.ratingHistory);
  const submitRating = useAppStore((state) => state.submitRating);
  const ratingSuccessMessage = useAppStore((state) => state.ratingSuccessMessage);
  const clearRatingSuccess = useAppStore((state) => state.clearRatingSuccess);
  const [activePendingId, setActivePendingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftState>(initialDraft);
  const [selectedTags, setSelectedTags] = useState<RatingTag[]>([]);
  const [comment, setComment] = useState("");

  const activePending = pendingRatings.find((item) => item.id === activePendingId) ?? null;

  useEffect(() => {
    if (!ratingSuccessMessage) {
      return;
    }
    const timeout = setTimeout(() => clearRatingSuccess(), 2200);
    return () => clearTimeout(timeout);
  }, [clearRatingSuccess, ratingSuccessMessage]);

  const resetDetail = () => {
    setActivePendingId(null);
    setDraft(initialDraft);
    setSelectedTags([]);
    setComment("");
  };

  const canSubmit = Object.values(draft).every((value) => value >= 1);

  const recentFeedback = useMemo(() => ratingHistory.filter((rating) => rating.fromUserId === useAppStore.getState().userId).slice(0, 4), [ratingHistory]);

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: themeColors.blueBright }]}>Ratings</Text>
        <Text style={[styles.title, { color: themeColors.text }]}>Pending player feedback</Text>
        <Text style={[styles.lead, { color: themeColors.textMuted }]}>Open a player, score the run on five dimensions, and submit once the sliders are complete.</Text>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Pending ratings</Text>
          <Text style={[styles.sectionMeta, { color: themeColors.textMuted }]}>{pendingRatings.length} left</Text>
        </View>

        {pendingRatings.map((item) => (
          <PendingRatingRow key={item.id} item={item} onPress={() => setActivePendingId(item.id)} />
        ))}

        {!pendingRatings.length ? (
          <View style={[styles.emptyState, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
            <Text style={[styles.emptyTitle, { color: themeColors.text }]}>You’re caught up</Text>
            <Text style={[styles.emptyBody, { color: themeColors.textMuted }]}>New completed runs will appear here when feedback is ready.</Text>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Recent feedback</Text>
        </View>

        {recentFeedback.map((rating) => {
          const player = getUserById(rating.toUserId);
          return (
            <View key={rating.id} style={styles.historyRow}>
              <View style={styles.historyAvatar}>
                <Text style={styles.historyAvatarText}>{player.avatar}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.historyName}>{player.fullName}</Text>
                <Text style={styles.historyMeta}>{rating.tags.slice(0, 2).join(" · ") || "Submitted feedback"}</Text>
              </View>
              <Text style={styles.historyScore}>{((rating.skill + rating.teamPlay + rating.reliability) / 3).toFixed(1)}</Text>
            </View>
          );
        })}
      </ScrollView>

      {ratingSuccessMessage ? (
        <View style={[styles.toast, { backgroundColor: themeColors.backgroundRaised, borderColor: themeColors.strokeStrong }]}>
          <Ionicons name="checkmark-circle" size={16} color={colors.green} />
          <Text style={[styles.toastText, { color: themeColors.text }]}>{ratingSuccessMessage}</Text>
        </View>
      ) : null}

      {activePending ? (
        <RatingDetailSheet
          pending={activePending}
          draft={draft}
          selectedTags={selectedTags}
          comment={comment}
          onClose={resetDetail}
          onChangeDraft={(key, value) => setDraft((prev) => ({ ...prev, [key]: value }))}
          onToggleTag={(tag) =>
            setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]))
          }
          onChangeComment={setComment}
          onSubmit={() => {
            submitRating({
              gameId: activePending.gameId,
              toUserId: activePending.playerId,
              ...draft,
              tags: selectedTags,
              comment,
            });
            resetDetail();
          }}
          canSubmit={canSubmit}
        />
      ) : null}
    </View>
  );
}

function PendingRatingRow({ item, onPress }: { item: PendingRating; onPress: () => void }) {
  const player = getUserById(item.playerId);
  const game = useAppStore((state) => state.games.find((entry) => entry.id === item.gameId));

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pendingRow, pressed && styles.pendingRowPressed]}>
      <View style={styles.pendingAvatar}>
        <Text style={styles.pendingAvatarText}>{player.avatar}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.pendingName}>{player.fullName}</Text>
        <Text style={styles.pendingMeta}>
          {game?.courtName ?? "Recent run"} · {new Date(item.playedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </Text>
      </View>
      <View style={styles.ratePill}>
        <Text style={styles.ratePillText}>Rate</Text>
        <Ionicons name="chevron-forward" size={14} color={colors.textMuted} />
      </View>
    </Pressable>
  );
}

function RatingDetailSheet({
  pending,
  draft,
  selectedTags,
  comment,
  onClose,
  onChangeDraft,
  onToggleTag,
  onChangeComment,
  onSubmit,
  canSubmit,
}: {
  pending: PendingRating;
  draft: DraftState;
  selectedTags: RatingTag[];
  comment: string;
  onClose: () => void;
  onChangeDraft: (key: SliderKey, value: number) => void;
  onToggleTag: (tag: RatingTag) => void;
  onChangeComment: (value: string) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}) {
  const { height } = useWindowDimensions();
  const player = getUserById(pending.playerId);
  const game = useAppStore((state) => state.games.find((entry) => entry.id === pending.gameId));
  const translateY = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      friction: 9,
      tension: 85,
    }).start();
  }, [translateY]);

  return (
    <Animated.View style={[styles.sheetBackdrop, { transform: [{ translateY }] }]}>
      <View style={styles.sheet}>
        <View style={styles.sheetHeader}>
          <Pressable onPress={onClose} style={styles.sheetIconButton}>
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </Pressable>
          <Text style={styles.sheetTitle}>Rate player</Text>
          <View style={styles.sheetIconButton} />
        </View>

        <ScrollView contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
          <View style={styles.playerHero}>
            <View style={styles.playerHeroAvatar}>
              <Text style={styles.playerHeroAvatarText}>{player.avatar}</Text>
            </View>
            <Text style={styles.playerHeroName}>{player.fullName}</Text>
            <Text style={styles.playerHeroMeta}>
              {player.skillTier} · {player.preferredPosition} · {game ? formatTimeRange(game.startTime, game.endTime) : ""}
            </Text>
          </View>

          {sliderKeys.map((slider) => (
            <RatingSlider
              key={slider.key}
              label={slider.label}
              value={draft[slider.key]}
              onChange={(value) => onChangeDraft(slider.key, value)}
            />
          ))}

          <View style={styles.tagSection}>
            <Text style={styles.subsectionTitle}>Feedback tags</Text>
            <View style={styles.tagWrap}>
              {tagOptions.map((tag) => {
                const selected = selectedTags.includes(tag);
                return (
                  <Pressable key={tag} onPress={() => onToggleTag(tag)} style={[styles.tagChip, selected && styles.tagChipSelected]}>
                    <Text style={[styles.tagChipText, selected && styles.tagChipTextSelected]}>{tag}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.commentBlock}>
            <Text style={styles.subsectionTitle}>Optional note</Text>
            <TextInput
              value={comment}
              onChangeText={onChangeComment}
              placeholder="Short feedback about the run"
              placeholderTextColor={colors.textSoft}
              style={styles.commentInput}
              multiline
            />
          </View>
        </ScrollView>

        <View style={styles.sheetFooter}>
          <Pressable onPress={onSubmit} disabled={!canSubmit} style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}>
            <Text style={styles.submitButtonText}>Submit rating</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

function RatingSlider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [trackWidth, setTrackWidth] = useState(0);

  const updateFromX = (locationX: number) => {
    if (!trackWidth) {
      return;
    }
    const next = Math.max(1, Math.min(5, Math.round((locationX / trackWidth) * 4 + 1)));
    onChange(next);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => updateFromX(event.nativeEvent.locationX),
        onPanResponderMove: (event) => updateFromX(event.nativeEvent.locationX),
      }),
    [trackWidth]
  );

  const fillWidth = trackWidth ? ((value || 0) / 5) * trackWidth : 0;

  return (
    <View style={styles.sliderBlock}>
      <View style={styles.sliderHeader}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>{value ? `${value}.0` : "Tap or drag"}</Text>
      </View>
      <View
        style={styles.sliderTrack}
        onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={[styles.sliderFill, { width: fillWidth }]} />
        <View style={[styles.sliderThumb, { left: Math.max(fillWidth - 14, 0) }]} />
      </View>
      <View style={styles.sliderScale}>
        {[1, 2, 3, 4, 5].map((tick) => (
          <Text key={tick} style={styles.sliderTick}>
            {tick}
          </Text>
        ))}
      </View>
    </View>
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
    gap: spacing.md,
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
  lead: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 21,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "700",
  },
  sectionMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
  },
  pendingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(255,255,255,0.028)",
  },
  pendingRowPressed: {
    opacity: 0.84,
  },
  pendingAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(119,168,255,0.14)",
  },
  pendingAvatarText: {
    color: colors.text,
    fontWeight: "800",
  },
  pendingName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  pendingMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    marginTop: 4,
  },
  ratePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  ratePillText: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  emptyState: {
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(255,255,255,0.03)",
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
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  historyAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  historyAvatarText: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "800",
  },
  historyName: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  historyMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    marginTop: 2,
  },
  historyScore: {
    color: colors.text,
    fontWeight: "700",
  },
  toast: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    bottom: 100,
    borderRadius: radius.md,
    backgroundColor: "rgba(12,18,28,0.96)",
    borderWidth: 1,
    borderColor: colors.strokeStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  toastText: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "600",
  },
  sheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(2,5,8,0.74)",
    justifyContent: "flex-end",
  },
  sheet: {
    height: "92%",
    backgroundColor: colors.backgroundRaised,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: "hidden",
  },
  sheetHeader: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.stroke,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  sheetIconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: 140,
  },
  playerHero: {
    alignItems: "center",
    gap: 6,
    paddingVertical: spacing.sm,
  },
  playerHeroAvatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(119,168,255,0.16)",
  },
  playerHeroAvatarText: {
    color: colors.text,
    fontSize: typography.heading,
    fontWeight: "800",
  },
  playerHeroName: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  playerHeroMeta: {
    color: colors.textMuted,
    fontSize: typography.meta,
    textAlign: "center",
    lineHeight: 18,
  },
  sliderBlock: {
    gap: spacing.xs,
  },
  sliderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sliderLabel: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  sliderValue: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  sliderTrack: {
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.07)",
    overflow: "visible",
    justifyContent: "center",
  },
  sliderFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: radius.pill,
    backgroundColor: colors.blue,
  },
  sliderThumb: {
    position: "absolute",
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.white,
    borderWidth: 5,
    borderColor: colors.blue,
    top: -10,
  },
  sliderScale: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sliderTick: {
    color: colors.textSoft,
    fontSize: typography.tiny,
  },
  tagSection: {
    gap: spacing.sm,
  },
  subsectionTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "700",
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  tagChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(255,255,255,0.022)",
  },
  tagChipSelected: {
    backgroundColor: "rgba(75,132,255,0.16)",
    borderColor: "rgba(141,180,255,0.24)",
  },
  tagChipText: {
    color: colors.textMuted,
    fontSize: typography.meta,
    fontWeight: "600",
  },
  tagChipTextSelected: {
    color: colors.text,
  },
  commentBlock: {
    gap: spacing.xs,
  },
  commentInput: {
    minHeight: 96,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(255,255,255,0.022)",
    padding: spacing.md,
    color: colors.text,
    textAlignVertical: "top",
  },
  sheetFooter: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.md,
    backgroundColor: "rgba(10,14,21,0.96)",
    borderTopWidth: 1,
    borderTopColor: colors.stroke,
  },
  submitButton: {
    height: 56,
    borderRadius: radius.xl,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  submitButtonDisabled: {
    backgroundColor: colors.slate,
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.white,
    fontSize: typography.body,
    fontWeight: "800",
  },
});
