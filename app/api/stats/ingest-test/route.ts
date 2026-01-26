import { NextResponse } from "next/server";
import { StatsIngestionService } from "@/lib/services/stats/stats_ingestion_service";
import { createTestCharacter, generateTestDataWithProgression, EXAMPLE_TEST_DATA, TestPlayerConfig } from "@/lib/services/stats/test-data-generator";
import { loadTestData, loadAllTestData } from "@/lib/services/stats/test-data-loader";
import { TeamStatsCharacter } from "@/lib/services/stats/stats_api_client";

/**
 * Test endpoint for ingestion with mock data
 * POST /api/stats/ingest-test
 * 
 * Body (optional):
 * {
 *   "useExample": true,  // Use example test data
 *   "useTestFiles": true,  // Use test data from JSON files (team 1, week 1 by default)
 *   "team": 1,  // Team number (1 or 2) - only used with useTestFiles
 *   "week": 1,  // Week number (1 or 2) - only used with useTestFiles
 *   "testConfigs": [...],   // Custom test configs (TestPlayerConfig[]) - will be converted to TeamStatsCharacter[]
 *   "testData": [...],   // Direct test data (TeamStatsCharacter[]) - use if you already have TeamStatsCharacter format
 *   "progression": 1.2   // Multiplier for progression test (simulates stat growth)
 * }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { useExample, useTestFiles, team, week, testConfigs, testData, progression } = body;

    let charactersToUse: TeamStatsCharacter[];

    if (useTestFiles) {
      // Load from test data JSON files
      const teamNum = (team === 1 || team === 2) ? team : 1;
      const weekNum = (week === 1 || week === 2) ? week : 1;
      charactersToUse = loadTestData(teamNum, weekNum);
      
      if (charactersToUse.length === 0) {
        return NextResponse.json(
          { success: false, error: `No test data found for team ${teamNum}, week ${weekNum}` },
          { status: 400 }
        );
      }
    } else if (testData && Array.isArray(testData)) {
      // Use provided test data (already in TeamStatsCharacter format)
      charactersToUse = testData;
    } else if (testConfigs && Array.isArray(testConfigs)) {
      // Convert TestPlayerConfig[] to TeamStatsCharacter[]
      if (progression && typeof progression === "number") {
        // Generate progression data (simulates second fetch with increased stats)
        charactersToUse = generateTestDataWithProgression(testConfigs, progression);
      } else {
        // Use base test configs
        charactersToUse = testConfigs.map(config => createTestCharacter(config));
      }
    } else if (useExample !== false) {
      // Use example test data (default)
      if (progression && typeof progression === "number") {
        // Generate progression data (simulates second fetch with increased stats)
        charactersToUse = generateTestDataWithProgression(EXAMPLE_TEST_DATA, progression);
      } else {
        // Use base example data
        charactersToUse = EXAMPLE_TEST_DATA.map(config => createTestCharacter(config));
      }
    } else {
      return NextResponse.json(
        { success: false, error: "No test data provided. Set 'useExample: true' or provide 'testData' array." },
        { status: 400 }
      );
    }

    // Run ingestion with test data
    const result = await StatsIngestionService.fetchAndStoreCumulativeStats(charactersToUse);

    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
      message: `✅ Test ingestion complete: ${result.data?.stored || 0} stored, ${result.data?.updated || 0} updated, ${result.data?.skipped || 0} skipped, ${result.data?.deltasCalculated || 0} deltas calculated`,
    });
  } catch (error) {
    console.error("Test ingestion error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
