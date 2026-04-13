export type SkillTier = "Beginner" | "Intermediate" | "Advanced" | "Elite";
export type GameStatus = "waiting" | "ongoing" | "cancelled";
export type GameFormat = "1v1" | "3v3" | "5v5";
export type MatchState =
  | "best-match"
  | "eligible"
  | "ineligible"
  | "waitlist"
  | "full"
  | "cancelled"
  | "ongoing";

export type TabId = "home" | "games" | "runs" | "create" | "ratings" | "profile";

export type User = {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  skillTier: SkillTier;
  skillScore: number;
  preferredPosition: string;
  homeLocation: string;
  travelRadius: number;
  sportsmanshipRating: number;
  personalityRating: number;
  reliabilityRating: number;
  teamPlayRating: number;
  gamesPlayed: number;
  badges: string[];
  themePreference: "dark" | "system";
  preferredFormats: GameFormat[];
  notificationsEnabled: boolean;
  showEligibleOnly: boolean;
};

export type Court = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  indoor: boolean;
  fullCourt: boolean;
  lighting: "low" | "good" | "excellent";
  popularity: number;
};

export type Game = {
  id: string;
  title: string;
  courtId: string;
  courtName: string;
  latitude: number;
  longitude: number;
  address: string;
  startTime: string;
  endTime: string;
  status: GameStatus;
  format: GameFormat;
  hostUserId: string;
  joinedPlayerIds: string[];
  maxPlayers: number;
  minSkillTier: SkillTier;
  maxSkillTier: SkillTier;
  notes: string;
  visibility: "public" | "private";
  requireApproval: boolean;
  allowWaitlist: boolean;
};

export type RatingTag =
  | "great teammate"
  | "ball hog"
  | "good defense"
  | "friendly"
  | "showed up late"
  | "no-show";

export type Rating = {
  id: string;
  gameId: string;
  fromUserId: string;
  toUserId: string;
  skill: number;
  sportsmanship: number;
  personality: number;
  teamPlay: number;
  reliability: number;
  tags: RatingTag[];
  comment: string;
};

export type PendingRating = {
  id: string;
  gameId: string;
  playerId: string;
  playedAt: string;
};

export type Filters = {
  query: string;
  skill: SkillTier | "Any";
  radiusMiles: number;
  timeWindow: "Now" | "Tonight" | "This week" | "Any";
  format: GameFormat | "Any";
  status: GameStatus | "Any";
  showEligibleOnly: boolean;
  sort: "nearest" | "soonest" | "best-match" | "most-spots";
};

export type EnrichedGame = Game & {
  distanceMiles: number;
  spotsLeft: number;
  hostReliability: number;
  fitScore: number;
  matchState: MatchState;
  eligibilityReason: string;
  isBestMatch: boolean;
  isSaved?: boolean;
  hasJoined?: boolean;
};
