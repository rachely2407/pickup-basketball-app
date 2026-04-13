import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/tokens";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { getCurrentUser, getUserById, useAppStore } from "@/store/app-store";

export function ProfileScreen() {
  const selectedProfileId = useAppStore((state) => state.selectedProfileId);
  const clearSelectedProfile = useAppStore((state) => state.clearSelectedProfile);
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const user = selectedProfileId ? getUserById(selectedProfileId) : getCurrentUser();
  const themeColors = useThemeColors();
  const [signOutMessage, setSignOutMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!signOutMessage) {
      return;
    }
    const timeout = setTimeout(() => setSignOutMessage(null), 1800);
    return () => clearTimeout(timeout);
  }, [signOutMessage]);

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {selectedProfileId ? (
          <Pressable style={styles.backRow} onPress={clearSelectedProfile}>
            <Ionicons name="chevron-back" size={16} color={colors.textMuted} />
            <Text style={[styles.backText, { color: themeColors.textMuted }]}>Back to your profile</Text>
          </Pressable>
        ) : null}
        <View style={styles.hero}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{user.avatar}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { color: themeColors.blueBright }]}>{selectedProfileId ? "Player profile" : "Profile"}</Text>
            <Text style={[styles.name, { color: themeColors.text }]}>{user.fullName}</Text>
            <Text style={[styles.username, { color: themeColors.blueBright }]}>@{user.username}</Text>
            <Text style={[styles.bio, { color: themeColors.textMuted }]}>{user.bio}</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <Stat label="Skill tier" value={user.skillTier} />
          <Stat label="Reliability" value={user.reliabilityRating.toFixed(1)} />
          <Stat label="Games" value={String(user.gamesPlayed)} />
        </View>

        <Card title="Rating breakdown" themeColors={themeColors}>
          <Breakdown label="Skill" value={4.6} />
          <Breakdown label="Sportsmanship" value={4.8} />
          <Breakdown label="Personality" value={4.7} />
          <Breakdown label="Team play" value={4.7} />
          <Breakdown label="Reliability" value={4.9} />
        </Card>

        <Card title="Badges" themeColors={themeColors}>
          <View style={styles.badges}>
            {user.badges.concat(["defensive stopper"]).map((badge) => (
              <View key={badge} style={styles.badge}>
                <Text style={[styles.badgeText, { color: themeColors.blueBright }]}>{badge}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card title="Match profile" themeColors={themeColors}>
          <Text style={[styles.body, { color: themeColors.textMuted }]}>
            CourtRun prioritizes advanced 3v3 and 5v5 runs within {settings.travelRadius} miles, with reliable hosts, evening starts, and balanced pace.
          </Text>
        </Card>

        {!selectedProfileId ? (
          <Card title="Settings" themeColors={themeColors}>
            <View style={styles.settingBlock}>
              <Text style={[styles.settingLabel, { color: themeColors.textMuted }]}>Theme</Text>
              <View style={[styles.segmented, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}>
                <SegmentButton label="Light" active={settings.theme === "light"} onPress={() => updateSettings({ theme: "light" })} themeColors={themeColors} />
                <SegmentButton label="Dark" active={settings.theme === "dark"} onPress={() => updateSettings({ theme: "dark" })} themeColors={themeColors} />
                <SegmentButton label="System" active={settings.theme === "system"} onPress={() => updateSettings({ theme: "system" })} themeColors={themeColors} />
              </View>
            </View>

            <View style={styles.toggleSettingRow}>
              <View>
                <Text style={[styles.settingLabel, { color: themeColors.textMuted }]}>Notifications</Text>
                <Text style={[styles.settingSubtext, { color: themeColors.textSoft }]}>Alerts for invites, run changes, and feedback requests.</Text>
              </View>
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={(value) => updateSettings({ notificationsEnabled: value })}
                trackColor={{ false: colors.slate, true: colors.blue }}
                thumbColor={colors.white}
              />
            </View>

            <View style={styles.settingBlock}>
              <View style={styles.settingInlineHeader}>
                <Text style={[styles.settingLabel, { color: themeColors.textMuted }]}>Travel radius</Text>
                <Text style={[styles.settingValue, { color: themeColors.text }]}>{settings.travelRadius} miles</Text>
              </View>
              <View style={styles.radiusRow}>
                {[3, 5, 7, 10].map((value) => (
                  <Pressable
                    key={value}
                    onPress={() => updateSettings({ travelRadius: value })}
                    style={[styles.radiusChip, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }, settings.travelRadius === value && [styles.radiusChipActive, { backgroundColor: themeColors.backgroundMuted, borderColor: themeColors.blueBright }]]}
                  >
                    <Text style={[styles.radiusChipText, { color: themeColors.textMuted }, settings.travelRadius === value && [styles.radiusChipTextActive, { color: themeColors.text }]]}>{value} mi</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.toggleSettingRow}>
              <View>
                <Text style={[styles.settingLabel, { color: themeColors.textMuted }]}>Eligible-only mode</Text>
                <Text style={[styles.settingSubtext, { color: themeColors.textSoft }]}>Hide runs that do not fit your level by default.</Text>
              </View>
              <Switch
                value={settings.showEligibleOnly}
                onValueChange={(value) => updateSettings({ showEligibleOnly: value })}
                trackColor={{ false: colors.slate, true: colors.blue }}
                thumbColor={colors.white}
              />
            </View>

            <View style={styles.settingBlock}>
              <Text style={[styles.settingLabel, { color: themeColors.textMuted }]}>Privacy</Text>
              <View style={[styles.segmented, { backgroundColor: themeColors.surfaceSoft, borderColor: themeColors.stroke }]}>
                <SegmentButton label="Public" active={settings.privacy === "public"} onPress={() => updateSettings({ privacy: "public" })} themeColors={themeColors} />
                <SegmentButton label="Private" active={settings.privacy === "private"} onPress={() => updateSettings({ privacy: "private" })} themeColors={themeColors} />
              </View>
            </View>

            <Pressable style={styles.signout} onPress={() => setSignOutMessage("Signed out of demo profile.")}>
              <Text style={[styles.signoutText, { color: themeColors.red }]}>Sign out</Text>
            </Pressable>
          </Card>
        ) : null}
      </ScrollView>

      {signOutMessage ? (
        <View style={[styles.toast, { backgroundColor: themeColors.backgroundRaised, borderColor: themeColors.strokeStrong }]}>
          <Ionicons name="checkmark-circle" size={16} color={colors.red} />
          <Text style={[styles.toastText, { color: themeColors.text }]}>{signOutMessage}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Card({ title, children, themeColors }: { title: string; children: React.ReactNode; themeColors: any }) {
  return (
    <View style={[styles.card, { backgroundColor: themeColors.surface, borderColor: themeColors.stroke }]}>
      <Text style={[styles.cardTitle, { color: themeColors.text }]}>{title}</Text>
      {children}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function Breakdown({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.breakdownRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.statValue}>{value.toFixed(1)}</Text>
    </View>
  );
}

function SegmentButton({ label, active, onPress, themeColors }: { label: string; active: boolean; onPress: () => void; themeColors: any }) {
  return (
    <Pressable onPress={onPress} style={[styles.segmentButton, active && [styles.segmentButtonActive, { backgroundColor: themeColors.backgroundMuted, borderColor: themeColors.blueBright }]]}>
      <Text style={[styles.segmentButtonText, { color: themeColors.textMuted }, active && [styles.segmentButtonTextActive, { color: themeColors.text }]]}>{label}</Text>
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
    gap: spacing.md,
  },
  hero: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
  },
  backRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  backText: {
    color: colors.textMuted,
    fontSize: typography.meta,
    fontWeight: "600",
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: "rgba(75,132,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 22,
  },
  kicker: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  name: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: "800",
    marginTop: 6,
    letterSpacing: -0.6,
  },
  username: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
    marginTop: 2,
  },
  bio: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  statRow: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  stat: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  statLabel: {
    color: colors.textSoft,
    fontSize: typography.tiny,
  },
  statValue: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "800",
    marginTop: 6,
  },
  card: {
    padding: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.028)",
    borderWidth: 1,
    borderColor: colors.stroke,
    gap: 10,
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "800",
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: "rgba(75,132,255,0.14)",
  },
  badgeText: {
    color: colors.blueBright,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  body: {
    color: colors.textMuted,
    fontSize: typography.body,
    lineHeight: 20,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs,
  },
  settingBlock: {
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  settingLabel: {
    color: colors.textMuted,
    fontSize: typography.body,
  },
  settingSubtext: {
    color: colors.textSoft,
    fontSize: typography.meta,
    marginTop: 4,
    maxWidth: 240,
    lineHeight: 18,
  },
  settingInlineHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  settingValueWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  settingValue: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: "600",
  },
  segmented: {
    flexDirection: "row",
    gap: spacing.xs,
    padding: 4,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: colors.stroke,
  },
  segmentButton: {
    flex: 1,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentButtonActive: {
    backgroundColor: "rgba(75,132,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(141,180,255,0.24)",
  },
  segmentButtonText: {
    color: colors.textMuted,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  segmentButtonTextActive: {
    color: colors.text,
  },
  toggleSettingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs,
    gap: spacing.md,
  },
  radiusRow: {
    flexDirection: "row",
    gap: spacing.xs,
    flexWrap: "wrap",
  },
  radiusChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.stroke,
    backgroundColor: "rgba(255,255,255,0.022)",
  },
  radiusChipActive: {
    backgroundColor: "rgba(75,132,255,0.16)",
    borderColor: "rgba(141,180,255,0.24)",
  },
  radiusChipText: {
    color: colors.textMuted,
    fontSize: typography.meta,
    fontWeight: "700",
  },
  radiusChipTextActive: {
    color: colors.text,
  },
  signout: {
    marginTop: spacing.xs,
    height: 50,
    borderRadius: radius.xl,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(239,68,68,0.15)",
  },
  signoutText: {
    color: colors.red,
    fontSize: typography.body,
    fontWeight: "800",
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
});
