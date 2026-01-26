import { TestPlayerConfig } from "./test-data-generator";
import { Player } from "@/lib/types";

/**
 * Convert existing Player data from database to TestPlayerConfig format
 * This allows you to use real player data as a base for testing
 */
export function playerToTestConfig(player: Player): TestPlayerConfig {
  return {
    characterId: parseInt(player.id, 10),
    characterName: player.name,
    teamId: player.team_id || "unknown",
    stats: {
      singles: (player as any).singles ?? 0,
      doubles: (player as any).doubles ?? 0,
      triples: (player as any).triples ?? 0,
      homeRuns: (player as any).homeRuns ?? 0,
      runsBattedIn: (player as any).runsBattedIn ?? 0,
      walks: (player as any).walks ?? 0,
      runs: (player as any).runs ?? 0,
      steals: (player as any).steals ?? 0,
      strikeOuts: (player as any).strikeOuts ?? 0,
      sacrificeFlys: (player as any).sacrificeFlys ?? 0,
      earnedRuns: (player as any).earnedRuns ?? 0,
      walksAllowed: (player as any).walksAllowed ?? 0,
      hitsAllowed: (player as any).hitsAllowed ?? 0,
      strikeoutsPitching: (player as any).strikeoutsPitching ?? 0,
      wins: (player as any).wins ?? 0,
      inningsPitched: (player as any).inningsPitched ?? 0,
      bigPlays: (player as any).bigPlays ?? 0,
      successfulBunts: (player as any).successfulBunts ?? 0,
      walksHit: (player as any).walksHit ?? 0,
      gidp: (player as any).gidp ?? 0,
      battersHit: (player as any).battersHit ?? 0,
      bobbles: (player as any).bobbles ?? 0,
      wallJumps: (player as any).wallJumps ?? 0,
    },
    dateUpdated: (player as any).dateUpdated || player.updated_at || new Date().toISOString(),
  };
}

/**
 * Convert array of players to test configs
 */
export function playersToTestConfigs(players: Player[]): TestPlayerConfig[] {
  return players.map(playerToTestConfig);
}
