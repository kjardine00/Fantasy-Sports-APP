import { TeamStatsCharacter } from "./stats_api_client";

/**
 * Generate test TeamStatsCharacter data for testing delta calculations
 * This simulates API responses with incremental stat changes
 */

export interface TestPlayerConfig {
  characterId: number;
  characterName: string;
  teamId: string;
  // Stats to set (all others default to 0)
  stats?: Partial<Omit<TeamStatsCharacter, "characterId" | "characterName" | "teamId" | "characterLogo" | "dateUpdated">>;
  dateUpdated?: string;
}

/**
 * Create a test TeamStatsCharacter with specified stats
 */
export function createTestCharacter(config: TestPlayerConfig): TeamStatsCharacter {
  const now = new Date().toISOString();
  
  return {
    characterId: config.characterId,
    characterName: config.characterName,
    teamId: config.teamId,
    characterLogo: `https://example.com/logo-${config.characterId}.png`,
    dateUpdated: config.dateUpdated || now,
    // Default all stats to 0, then override with provided values
    singles: 0,
    doubles: 0,
    triples: 0,
    homeRuns: 0,
    runsBattedIn: 0,
    walks: 0,
    runs: 0,
    steals: 0,
    strikeOuts: 0,
    sacrificeFlys: 0,
    earnedRuns: 0,
    walksAllowed: 0,
    hitsAllowed: 0,
    strikeoutsPitching: 0,
    wins: 0,
    inningsPitched: 0,
    bigPlays: 0,
    successfulBunts: 0,
    walksHit: 0,
    gidp: 0,
    battersHit: 0,
    bobbles: 0,
    wallJumps: 0,
    // Override with provided stats
    ...config.stats,
  };
}

/**
 * Generate test data that simulates stat progression over time
 * Useful for testing delta calculations
 */
export function generateTestDataWithProgression(
  baseConfigs: TestPlayerConfig[],
  progressionMultiplier: number = 1.2
): TeamStatsCharacter[] {
  return baseConfigs.map(config => {
    const stats = config.stats || {};
    const updatedStats: any = {};
    
    // Multiply all numeric stats by progression multiplier to simulate growth
    const statFields = [
      "singles", "doubles", "triples", "homeRuns",
      "runsBattedIn", "walks", "runs", "steals",
      "strikeOuts", "sacrificeFlys",
      "earnedRuns", "walksAllowed", "hitsAllowed",
      "strikeoutsPitching", "wins", "inningsPitched",
      "bigPlays", "successfulBunts", "walksHit",
      "gidp", "battersHit", "bobbles", "wallJumps",
    ];
    
    for (const field of statFields) {
      if (stats[field as keyof typeof stats] !== undefined) {
        updatedStats[field] = Math.round((stats[field as keyof typeof stats] as number) * progressionMultiplier);
      }
    }
    
    // Create a slightly later dateUpdated
    const baseDate = config.dateUpdated ? new Date(config.dateUpdated) : new Date();
    const laterDate = new Date(baseDate.getTime() + 24 * 60 * 60 * 1000); // +1 day
    
    return createTestCharacter({
      ...config,
      stats: { ...stats, ...updatedStats },
      dateUpdated: laterDate.toISOString(),
    });
  });
}

/**
 * Example test data - you can replace this with actual player data from your DB
 */
export const EXAMPLE_TEST_DATA: TestPlayerConfig[] = [
  {
    characterId: 1,
    characterName: "Test Player 1",
    teamId: "team-1",
    stats: {
      singles: 10,
      doubles: 5,
      triples: 2,
      homeRuns: 3,
      runsBattedIn: 15,
      walks: 8,
      runs: 12,
      steals: 4,
      strikeOuts: 6,
      sacrificeFlys: 1,
      earnedRuns: 0,
      walksAllowed: 0,
      hitsAllowed: 0,
      strikeoutsPitching: 0,
      wins: 0,
      inningsPitched: 0,
      bigPlays: 2,
      successfulBunts: 1,
      walksHit: 0,
      gidp: 1,
      battersHit: 0,
      bobbles: 0,
      wallJumps: 0,
    },
    dateUpdated: "2026-01-24T12:00:00Z",
  },
  {
    characterId: 2,
    characterName: "Test Pitcher 1",
    teamId: "team-1",
    stats: {
      singles: 0,
      doubles: 0,
      triples: 0,
      homeRuns: 0,
      runsBattedIn: 0,
      walks: 0,
      runs: 0,
      steals: 0,
      strikeOuts: 0,
      sacrificeFlys: 0,
      earnedRuns: 5,
      walksAllowed: 8,
      hitsAllowed: 12,
      strikeoutsPitching: 25,
      wins: 2,
      inningsPitched: 15.0,
      bigPlays: 0,
      successfulBunts: 0,
      walksHit: 0,
      gidp: 0,
      battersHit: 1,
      bobbles: 0,
      wallJumps: 0,
    },
    dateUpdated: "2026-01-24T12:00:00Z",
  },
];
