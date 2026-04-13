import { create } from "zustand";

import { currentUserId, games, ratings, users } from "@/data/seed";
import { enrichGames, filterAndSortGames } from "@/lib/matching";
import { EnrichedGame, Filters, Game, PendingRating, Rating, TabId } from "@/types/domain";

const baseGames = enrichGames(games);

type AppState = {
  activeTab: TabId;
  selectedGameId: string | null;
  selectedProfileId: string | null;
  filters: Filters;
  games: EnrichedGame[];
  userId: string;
  pendingRatings: PendingRating[];
  ratingHistory: Rating[];
  savedGameIds: string[];
  joinMessage: string | null;
  ratingSuccessMessage: string | null;
  settings: {
    theme: "light" | "dark" | "system";
    notificationsEnabled: boolean;
    travelRadius: number;
    showEligibleOnly: boolean;
    privacy: "public" | "private";
  };
  setTab: (tab: TabId) => void;
  selectGame: (gameId: string | null) => void;
  openProfile: (userId: string) => void;
  clearSelectedProfile: () => void;
  updateFilters: (patch: Partial<Filters>) => void;
  createGame: (game: Game) => void;
  joinGame: (gameId: string) => void;
  toggleSavedGame: (gameId: string) => void;
  recenterMapToken: number;
  triggerRecenter: () => void;
  shareGame: (gameId: string) => void;
  submitRating: (rating: Omit<Rating, "id" | "fromUserId">) => void;
  clearRatingSuccess: () => void;
  updateSettings: (patch: Partial<AppState["settings"]>) => void;
};

const seedPendingRatings: PendingRating[] = [
  { id: "pr-1", playerId: "u-1", gameId: "g-18", playedAt: "2026-04-05T18:50:00-04:00" },
  { id: "pr-2", playerId: "u-2", gameId: "g-14", playedAt: "2026-04-06T12:15:00-04:00" },
  { id: "pr-3", playerId: "u-4", gameId: "g-9", playedAt: "2026-04-06T06:30:00-04:00" },
];

export const defaultFilters: Filters = {
  query: "",
  skill: "Any",
  radiusMiles: 8,
  timeWindow: "Any",
  format: "Any",
  status: "Any",
  showEligibleOnly: false,
  sort: "best-match",
};

export const useAppStore = create<AppState>((set, get) => ({
  activeTab: "home",
  selectedGameId: null,
  selectedProfileId: null,
  filters: defaultFilters,
  games: baseGames,
  userId: currentUserId,
  pendingRatings: seedPendingRatings,
  ratingHistory: ratings,
  savedGameIds: ["g-10"],
  joinMessage: null,
  ratingSuccessMessage: null,
  settings: {
    theme: "dark",
    notificationsEnabled: true,
    travelRadius: 7,
    showEligibleOnly: false,
    privacy: "public",
  },
  recenterMapToken: 0,
  setTab: (activeTab) => set({ activeTab }),
  selectGame: (selectedGameId) => set({ selectedGameId }),
  openProfile: (selectedProfileId) => set({ selectedProfileId, activeTab: "profile" }),
  clearSelectedProfile: () => set({ selectedProfileId: null }),
  updateFilters: (patch) => set({ filters: { ...get().filters, ...patch } }),
  createGame: (game) =>
    set((state) => {
      const nextGames = enrichGames([game, ...state.games]);
      return {
        games: nextGames,
        selectedGameId: game.id,
        activeTab: "home",
      };
    }),
  joinGame: (gameId) =>
    set((state) => {
      const nextGames = state.games.map((game) => {
        if (game.id !== gameId || game.hasJoined || ["ineligible", "cancelled", "ongoing"].includes(game.matchState)) {
          return game;
        }

        const joinedPlayerIds = game.joinedPlayerIds.includes(state.userId)
          ? game.joinedPlayerIds
          : [...game.joinedPlayerIds, state.userId];

        return {
          ...game,
          joinedPlayerIds,
          spotsLeft: Math.max(game.spotsLeft - 1, 0),
          hasJoined: true,
        };
      });

      return {
        games: nextGames,
        joinMessage: "You’re in. Added to the run.",
      };
    }),
  toggleSavedGame: (gameId) =>
    set((state) => ({
      savedGameIds: state.savedGameIds.includes(gameId)
        ? state.savedGameIds.filter((id) => id !== gameId)
        : [...state.savedGameIds, gameId],
    })),
  triggerRecenter: () => set((state) => ({ recenterMapToken: state.recenterMapToken + 1, selectedGameId: null })),
  shareGame: (gameId) => set({ joinMessage: `Share link copied for ${get().games.find((game) => game.id === gameId)?.title ?? "run"}.` }),
  submitRating: (rating) =>
    set((state) => ({
      pendingRatings: state.pendingRatings.filter((item) => !(item.playerId === rating.toUserId && item.gameId === rating.gameId)),
      ratingHistory: [
        {
          id: `r-${Date.now()}`,
          fromUserId: state.userId,
          ...rating,
        },
        ...state.ratingHistory,
      ],
      ratingSuccessMessage: `Rating submitted for ${getUserById(rating.toUserId).fullName}.`,
    })),
  clearRatingSuccess: () => set({ ratingSuccessMessage: null }),
  updateSettings: (patch) =>
    set((state) => ({
      settings: {
        ...state.settings,
        ...patch,
      },
    })),
}));

export function useVisibleGames() {
  const games = useAppStore((state) => state.games);
  const filters = useAppStore((state) => state.filters);
  const savedGameIds = useAppStore((state) => state.savedGameIds);
  return filterAndSortGames(
    games.map((game) => ({
      ...game,
      isSaved: savedGameIds.includes(game.id),
    })),
    filters
  );
}

export function getCurrentUser() {
  return users.find((user) => user.id === currentUserId)!;
}

export function getUserById(id: string) {
  return users.find((user) => user.id === id)!;
}

export function getRatingsForUser(id: string) {
  return useAppStore.getState().ratingHistory.filter((rating) => rating.toUserId === id);
}

export function useRunsByUser() {
  const games = useAppStore((state) => state.games);
  const userId = useAppStore((state) => state.userId);
  const savedGameIds = useAppStore((state) => state.savedGameIds);

  const enriched = games.map((game) => ({
    ...game,
    isSaved: savedGameIds.includes(game.id),
  }));

  return {
    hostedRuns: enriched.filter((game) => game.hostUserId === userId),
    joinedRuns: enriched.filter((game) => game.joinedPlayerIds.includes(userId) || game.hasJoined),
  };
}
