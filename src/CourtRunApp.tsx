import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TabBar } from "@/components/navigation/TabBar";
import { colors } from "@/constants/tokens";
import { useAppStore } from "@/store/app-store";
import { CreateScreen } from "@/screens/create/CreateScreen";
import { GamesScreen } from "@/screens/games/GamesScreen";
import { HomeScreen } from "@/screens/home/HomeScreen";
import { ProfileScreen } from "@/screens/profile/ProfileScreen";
import { RatingsScreen } from "@/screens/ratings/RatingsScreen";
import { RunsScreen } from "@/screens/runs/RunsScreen";
import { useThemeColors } from "@/hooks/use-theme-colors";

export function CourtRunApp() {
  const activeTab = useAppStore((state) => state.activeTab);
  const setTab = useAppStore((state) => state.setTab);
  const themeColors = useThemeColors();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]} edges={["top", "left", "right"]}>
      <View style={[styles.app, { backgroundColor: themeColors.background }]}>
        <View style={styles.screen}>
          {activeTab === "home" ? <HomeScreen /> : null}
          {activeTab === "games" ? <GamesScreen /> : null}
          {activeTab === "runs" ? <RunsScreen /> : null}
          {activeTab === "create" ? <CreateScreen /> : null}
          {activeTab === "ratings" ? <RatingsScreen /> : null}
          {activeTab === "profile" ? <ProfileScreen /> : null}
        </View>
        <TabBar activeTab={activeTab} onChange={setTab} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  app: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screen: {
    flex: 1,
  },
});
