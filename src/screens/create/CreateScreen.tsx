import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { courts, currentUserId } from "@/data/seed";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { useAppStore } from "@/store/app-store";
import { GameFormat, SkillTier } from "@/types/domain";

const formats: GameFormat[] = ["1v1", "3v3", "5v5"];
const skills: SkillTier[] = ["Beginner", "Intermediate", "Advanced", "Elite"];

export function CreateScreen() {
  const themeColors = useThemeColors();
  const createGame = useAppStore((state) => state.createGame);
  const [format, setFormat] = useState<GameFormat>("3v3");
  const [minSkillTier, setMinSkillTier] = useState<SkillTier>("Intermediate");
  const [maxSkillTier, setMaxSkillTier] = useState<SkillTier>("Advanced");
  const [privateGame, setPrivateGame] = useState(false);
  const [requireApproval, setRequireApproval] = useState(true);
  const [allowWaitlist, setAllowWaitlist] = useState(true);
  const [courtName, setCourtName] = useState("Pier 2 Courts");
  const [dateTime, setDateTime] = useState("Mon, Apr 6 · 7:30 PM");
  const [notes, setNotes] = useState("Structured run, quick rotations, communicate on defense.");

  const courtSuggestions = useMemo(() => {
    return courts.filter((court) => court.name !== courtName).slice(0, 4);
  }, [courtName]);

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: themeColors.blueBright }]}>Create run</Text>
        <Text style={[styles.title, { color: themeColors.text }]}>Host a session with the right player mix</Text>
        <Text style={[styles.lead, { color: themeColors.textMuted }]}>Use a tighter brief so players understand the pace, skill band, and structure before they join.</Text>

        <Block title="Court" themeColors={themeColors}>
          <View style={[styles.field, { backgroundColor: themeColors.surfaceSoft }]}>
            <Text style={[styles.fieldLabel, { color: themeColors.textSoft }]}>Court / location</Text>
            <View style={styles.fieldInputRow}>
              <Ionicons name="location-outline" size={16} color={themeColors.textSoft} />
              <Text style={[styles.selectedCourtText, { color: themeColors.text }]}>{courtName}</Text>
            </View>
            <View style={styles.suggestionWrap}>
              <Text style={[styles.suggestionHeader, { color: themeColors.textSoft }]}>Suggested nearby</Text>
              {courtSuggestions.map((court) => (
                <Pressable
                  key={court.id}
                  onPress={() => {
                    setCourtName(court.name);
                  }}
                  style={[styles.suggestionRow, { borderTopColor: themeColors.stroke }]}
                >
                  <View style={[styles.suggestionIcon, { backgroundColor: themeColors.backgroundMuted }]}>
                    <Ionicons name={court.indoor ? "home-outline" : "basketball-outline"} size={14} color={themeColors.blueBright} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.suggestionTitle, { color: themeColors.text }]}>{court.name}</Text>
                    <Text style={[styles.suggestionMeta, { color: themeColors.textSoft }]}>{court.address}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
          <InputField label="Date / time" value={dateTime} onChangeText={setDateTime} icon="calendar-outline" themeColors={themeColors} />
        </Block>

        <Block title="Format" themeColors={themeColors}>
          <RowChips options={formats} value={format} onChange={(value) => setFormat(value as GameFormat)} />
          <View style={[styles.inlineMetric, { backgroundColor: themeColors.surfaceSoft }]}>
            <Text style={[styles.inlineMetricLabel, { color: themeColors.textSoft }]}>Max players</Text>
            <Text style={[styles.inlineMetricValue, { color: themeColors.text }]}>{format === "5v5" ? "10" : format === "3v3" ? "6" : "2"}</Text>
          </View>
        </Block>

        <Block title="Skill band" themeColors={themeColors}>
          <Text style={[styles.helper, { color: themeColors.textMuted }]}>Only players in this range will be recommended or allowed to join.</Text>
          <RowChips options={skills} value={minSkillTier} onChange={(value) => setMinSkillTier(value as SkillTier)} />
          <RowChips options={skills} value={maxSkillTier} onChange={(value) => setMaxSkillTier(value as SkillTier)} compact />
        </Block>

        <Block title="Run notes" themeColors={themeColors}>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Structured run, quick rotations, communicate on defense."
            placeholderTextColor={themeColors.textSoft}
            style={[styles.textarea, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke, color: themeColors.text }]}
          />
        </Block>

        <Block title="Controls" themeColors={themeColors}>
          <Toggle label="Private game" value={privateGame} onValueChange={setPrivateGame} />
          <Toggle label="Require approval to join" value={requireApproval} onValueChange={setRequireApproval} />
          <Toggle label="Allow waitlist" value={allowWaitlist} onValueChange={setAllowWaitlist} />
        </Block>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: themeColors.backgroundRaised }]}>
        <Pressable
          style={[styles.button, { backgroundColor: themeColors.blue }]}
          onPress={() =>
            createGame({
              id: `g-${Date.now()}`,
              title: "Custom Hosted Run",
              courtId: "c-1",
              courtName,
              latitude: 40.699,
              longitude: -73.997,
              address: "150 Furman St",
              startTime: "2026-04-06T19:30:00-04:00",
              endTime: "2026-04-06T21:00:00-04:00",
              status: "waiting",
              format,
              hostUserId: currentUserId,
              joinedPlayerIds: [],
              maxPlayers: format === "5v5" ? 10 : format === "3v3" ? 6 : 2,
              minSkillTier,
              maxSkillTier,
              notes,
              visibility: privateGame ? "private" : "public",
              requireApproval,
              allowWaitlist,
            })
          }
        >
          <Text style={[styles.buttonText, { color: themeColors.white }]}>Create run</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Block({ title, children, themeColors }: { title: string; children: React.ReactNode; themeColors: any }) {
  return (
    <View style={[styles.block, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
      <Text style={[styles.blockTitle, { color: themeColors.text }]}>{title}</Text>
      {children}
    </View>
  );
}

function InputField({
  label,
  value,
  onChangeText,
  icon,
  themeColors,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  icon: keyof typeof Ionicons.glyphMap;
  themeColors: any;
}) {
  return (
    <View style={[styles.field, { backgroundColor: themeColors.surfaceSoft }]}>
      <Text style={[styles.fieldLabel, { color: themeColors.textSoft }]}>{label}</Text>
      <View style={styles.fieldInputRow}>
        <Ionicons name={icon} size={16} color={themeColors.textSoft} />
        <TextInput value={value} onChangeText={onChangeText} style={[styles.fieldInput, { color: themeColors.text }]} placeholderTextColor={themeColors.textSoft} />
      </View>
    </View>
  );
}

function RowChips({
  options,
  value,
  onChange,
  compact,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <View style={[styles.chips, compact && { marginTop: spacing.xs }]}>
      {options.map((option) => (
        <Pressable key={option} style={[styles.chip, value === option && styles.chipActive]} onPress={() => onChange(option)}>
          <Text style={styles.chipText}>{option}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Toggle({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.slate, true: colors.blue }} thumbColor={colors.white} />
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
    paddingBottom: 140,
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
  block: {
    backgroundColor: "rgba(255,255,255,0.028)",
    borderWidth: 1,
    borderColor: colors.stroke,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
  },
  blockTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "700",
  },
  field: {
    backgroundColor: "rgba(255,255,255,0.022)",
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 6,
  },
  fieldLabel: {
    color: colors.textSoft,
    fontSize: typography.tiny,
    textTransform: "uppercase",
  },
  fieldInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingTop: 2,
  },
  fieldInputRowFocused: {
    opacity: 1,
  },
  fieldInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
    paddingVertical: 0,
    ...({
      outlineWidth: 0,
      outlineColor: "transparent",
      outlineStyle: "none",
      borderWidth: 0,
      backgroundColor: "transparent",
    } as object),
  },
  suggestionWrap: {
    marginTop: spacing.xs,
    gap: 2,
  },
  selectedCourtText: {
    fontSize: typography.body,
    fontWeight: "700",
  },
  suggestionHeader: {
    fontSize: typography.tiny,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 2,
    marginBottom: 4,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(75,132,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  suggestionTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  suggestionMeta: {
    color: colors.textSoft,
    fontSize: typography.meta,
    marginTop: 2,
  },
  inlineMetric: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.022)",
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 12,
  },
  inlineMetricLabel: {
    color: colors.textSoft,
    fontSize: typography.meta,
  },
  inlineMetricValue: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "700",
  },
  helper: {
    color: colors.textMuted,
    fontSize: typography.meta,
    lineHeight: 18,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  chipActive: {
    backgroundColor: "rgba(75,132,255,0.16)",
    borderColor: "rgba(141,180,255,0.22)",
  },
  chipText: {
    color: colors.text,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  textarea: {
    minHeight: 98,
    borderRadius: radius.lg,
    backgroundColor: "rgba(255,255,255,0.022)",
    borderWidth: 1,
    borderColor: colors.stroke,
    color: colors.text,
    padding: spacing.sm,
    textAlignVertical: "top",
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  toggleLabel: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: "rgba(8,12,18,0.94)",
  },
  button: {
    height: 56,
    borderRadius: radius.xl,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: typography.body,
    fontWeight: "800",
  },
});
