import { currentUserId, users } from "@/data/seed";
import { EnrichedGame, Filters, Game, SkillTier } from "@/types/domain";
import { clamp } from "@/lib/formatting";

const skillRank: Record<SkillTier, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
  Elite: 4,
};

const currentUser = users.find((user) => user.id === currentUserId)!;
const home = { latitude: 40.7184, longitude: -73.9602 };

function milesBetween(aLat: number, aLng: number, bLat: number, bLng: number) {
  const dx = (aLng - bLng) * 53;
  const dy = (aLat - bLat) * 69;
  return Math.sqrt(dx * dx + dy * dy);
}

function hoursUntil(iso: string) {
  const now = new Date("2026-04-05T17:00:00-04:00").getTime();
  const target = new Date(iso).getTime();
  return (target - now) / 36e5;
}

export function enrichGames(games: Game[]): EnrichedGame[] {
  const enriched = games.map((game) => {
    const host = users.find((user) => user.id === game.hostUserId) ?? currentUser;
    const distanceMiles = milesBetween(home.latitude, home.longitude, game.latitude, game.longitude);
    const spotsLeft = Math.max(game.maxPlayers - (game.joinedPlayerIds.length + 1), 0);
    const userRank = skillRank[currentUser.skillTier];
    const minRank = skillRank[game.minSkillTier];
    const maxRank = skillRank[game.maxSkillTier];
    const skillFit = userRank < minRank ? 0 : userRank > maxRank ? 0.12 : 1 - Math.abs((minRank + maxRank) / 2 - userRank) * 0.18;
    const distanceFit = clamp(1 - distanceMiles / Math.max(currentUser.travelRadius, 1), 0, 1);
    const timeDelta = hoursUntil(game.startTime);
    const timeFit = timeDelta < 0 ? 0.2 : clamp(1 - Math.abs(timeDelta - 3) / 12, 0.35, 1);
    const formatFit = currentUser.preferredFormats.includes(game.format) ? 1 : 0.62;
    const hostFit = host.reliabilityRating / 5;
    const fitScore = Math.round((skillFit * 0.36 + distanceFit * 0.19 + timeFit * 0.16 + formatFit * 0.14 + hostFit * 0.15) * 100);

    let matchState: EnrichedGame["matchState"] = "eligible";
    let eligibilityReason = "Strong fit for your level and preferences.";

    if (game.status === "cancelled") {
      matchState = "cancelled";
      eligibilityReason = "Run cancelled by the host.";
    } else if (game.status === "ongoing") {
      matchState = "ongoing";
      eligibilityReason = "Game already in progress.";
    } else if (userRank < minRank) {
      matchState = "ineligible";
      eligibilityReason = "This run is above your current skill band.";
    } else if (userRank > maxRank) {
      matchState = "ineligible";
      eligibilityReason = "This run is intentionally capped to protect game quality.";
    } else if (spotsLeft <= 0 && game.allowWaitlist) {
      matchState = "waitlist";
      eligibilityReason = "Lineup is full, but waitlist is open.";
    } else if (spotsLeft <= 0) {
      matchState = "full";
      eligibilityReason = "No spots left in the active rotation.";
    }

    return {
      ...game,
      distanceMiles: Number(distanceMiles.toFixed(1)),
      spotsLeft,
      hostReliability: host.reliabilityRating,
      fitScore,
      matchState,
      eligibilityReason,
      isBestMatch: false,
    };
  });

  const bestMatch = [...enriched]
    .filter((game) => game.matchState === "eligible")
    .sort((a, b) => b.fitScore - a.fitScore)[0];

  return enriched.map((game) =>
    bestMatch && game.id === bestMatch.id
      ? {
          ...game,
          matchState: "best-match",
          isBestMatch: true,
          eligibilityReason: "Best fit based on skill, distance, time, and host reliability.",
        }
      : game
  );
}

export function filterAndSortGames(games: EnrichedGame[], filters: Filters) {
  return games
    .filter((game) => {
      const host = users.find((user) => user.id === game.hostUserId);
      const query = filters.query.trim().toLowerCase();
      if (
        query &&
        ![game.title, game.courtName, game.address, host?.fullName, host?.username]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query))
      ) {
        return false;
      }
      if (filters.skill !== "Any" && !(game.minSkillTier === filters.skill || game.maxSkillTier === filters.skill || (skillRank[filters.skill] >= skillRank[game.minSkillTier] && skillRank[filters.skill] <= skillRank[game.maxSkillTier]))) {
        return false;
      }
      if (filters.radiusMiles < game.distanceMiles) {
        return false;
      }
      if (filters.format !== "Any" && game.format !== filters.format) {
        return false;
      }
      if (filters.status !== "Any" && game.status !== filters.status) {
        return false;
      }
      if (filters.showEligibleOnly && (game.matchState === "ineligible" || game.matchState === "cancelled")) {
        return false;
      }
      if (filters.timeWindow === "Now" && game.status !== "ongoing") {
        return false;
      }
      if (filters.timeWindow === "Tonight" && !["2026-04-05"].includes(game.startTime.slice(0, 10))) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case "nearest":
          return a.distanceMiles - b.distanceMiles;
        case "soonest":
          return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
        case "most-spots":
          return b.spotsLeft - a.spotsLeft;
        case "best-match":
        default:
          return b.fitScore - a.fitScore;
      }
    });
}
