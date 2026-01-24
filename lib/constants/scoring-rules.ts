/**
 * Scoring rules for fantasy sports statistics
 * Maps each statistic to its point value
 */
export const SCORING_RULES = {
  // Batting Stats
  Singles: 1,
  Doubles: 2,
  Triples: 3,
  Homeruns: 4,
  "Successful Bunts": 0.5,
  "Sac Flys": 0.5,
  Strikeouts: -2,
  "Walks (4 Balls)": 1,
  "Walks (Hit)": 1,
  RBI: 1,
  Runs: 1,
  GIDP: -2,
  "Bases Stolen": 2,

  // Pitching Stats
  "Earned Runs": -1,
  "Batters Walked": -0.3,
  "Batters Hit": -0.3,
  "Hits Allowed": -0.3,
  "Outs Pitched": 0.3,
  "Strikeouts Pitched": 2,
  Wins: 3,

  // Defense/Misc Stats
  "Big Plays": 2,
  Bobbles: 3,
  "Wall Jumps": 5,
} as const;

/**
 * Type for scoring rule keys
 */
export type ScoringStatKey = keyof typeof SCORING_RULES;

/**
 * Get the point value for a given statistic
 * @param stat - The statistic name
 * @returns The point value, or undefined if the stat doesn't exist
 */
export function getScoringValue(stat: ScoringStatKey): number {
  return SCORING_RULES[stat];
}

/**
 * Get all scoring rules as an array of [stat, value] pairs
 * @returns Array of tuples containing stat name and point value
 */
export function getScoringRulesAsPairs(): Array<[string, number]> {
  return Object.entries(SCORING_RULES) as Array<[ScoringStatKey, number]>;
}
