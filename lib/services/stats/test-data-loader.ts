import { TeamStatsCharacter } from "./stats_api_client";

// Import JSON files - TypeScript/Next.js should handle this
const testData1Week1 = require("./test-data/test-data-1-week1.json");
const testData1Week2 = require("./test-data/test-data-1-week2.json");
const testData2Week1 = require("./test-data/test-data-2-week1.json");
const testData2Week2 = require("./test-data/test-data-2-week2.json");

/**
 * Load test data from JSON files
 * These files contain TeamStatsCharacter[] in the format expected from the API
 */
export function loadTestData(team: 1 | 2, week: 1 | 2): TeamStatsCharacter[] {
  if (team === 1 && week === 1) {
    return testData1Week1 as TeamStatsCharacter[];
  }
  if (team === 1 && week === 2) {
    return testData1Week2 as TeamStatsCharacter[];
  }
  if (team === 2 && week === 1) {
    return testData2Week1 as TeamStatsCharacter[];
  }
  if (team === 2 && week === 2) {
    return testData2Week2 as TeamStatsCharacter[];
  }
  return [];
}

/**
 * Load all test data (both teams, both weeks)
 */
export function loadAllTestData(): {
  team1Week1: TeamStatsCharacter[];
  team1Week2: TeamStatsCharacter[];
  team2Week1: TeamStatsCharacter[];
  team2Week2: TeamStatsCharacter[];
} {
  return {
    team1Week1: loadTestData(1, 1),
    team1Week2: loadTestData(1, 2),
    team2Week1: loadTestData(2, 1),
    team2Week2: loadTestData(2, 2),
  };
}
