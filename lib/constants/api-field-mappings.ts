/**
 * Maps API field names to database column names
 * Used when transforming API responses to DB inserts
 */

export const API_FIELD_TO_DB_COLUMN: Record<string, string> = {
  // Character identification
  characterId: "id",
  characterName: "name",
  
  // Hitting stats
  singles: "singles",
  doubles: "doubles",
  triples: "triples",
  homeRuns: "homeRuns",
  runsBattedIn: "runsBattedIn",
  walks: "walks",
  runs: "runs",
  steals: "steals",
  strikeOuts: "strikeOuts", // batting strikeouts
  sacrificeFlys: "sacrificeFlys",
  
  // Pitching stats
  earnedRuns: "earnedRuns",
  walksAllowed: "walksAllowed",
  hitsAllowed: "hitsAllowed",
  strikeoutsPitching: "strikeoutsPitching",
  wins: "wins",
  inningsPitched: "inningsPitched",
  
  // Fielding stats
  bigPlays: "bigPlays",
  
  // Missing stats (nullable)
  successfulBunts: "successfulBunts",
  walksHit: "walksHit",
  gidp: "gidp",
  battersHit: "battersHit",
  bobbles: "bobbles",
  wallJumps: "wallJumps",
  
  // Metadata
  dateUpdated: "dateUpdated",
  teamId: "team_id",
};

/**
 * List of hitting stat fields (for scoring calculations)
 */
export const HITTING_STATS = [
  "singles",
  "doubles",
  "triples",
  "homeRuns",
  "runsBattedIn",
  "walks",
  "runs",
  "steals",
  "strikeOuts",
  "sacrificeFlys",
  "successfulBunts",
  "walksHit",
  "gidp",
] as const;

/**
 * List of pitching stat fields (for scoring calculations)
 */
export const PITCHING_STATS = [
  "earnedRuns",
  "walksAllowed",
  "hitsAllowed",
  "strikeoutsPitching",
  "wins",
  "inningsPitched",
  "battersHit",
] as const;

/**
 * List of fielding stat fields (for scoring calculations)
 */
export const FIELDING_STATS = [
  "bigPlays",
  "bobbles",
  "wallJumps",
] as const;
