import { NextResponse } from "next/server";
import { findAll } from "@/lib/database/queries/players_queries";
import { playersToTestConfigs } from "@/lib/services/stats/player-to-test-data";

export async function GET() {
  try {
    const result = await findAll();
    
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }

    const players = result.data || [];
    const testConfigs = playersToTestConfigs(players);

    return NextResponse.json({
      success: true,
      data: {
        players: players.length,
        testConfigs,
        // Also provide ready-to-use JSON for copy/paste
        jsonForTest: JSON.stringify(testConfigs, null, 2),
      },
      message: `Found ${players.length} players. Use 'testConfigs' array with /api/stats/ingest-test`,
    });
  } catch (error) {
    console.error("Error fetching players for test data:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
