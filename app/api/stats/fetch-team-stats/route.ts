import { NextResponse } from "next/server";
import { StatsApiClient } from "@/lib/services/stats/stats_api_client";

export async function GET() {
  try {
    const teamStats = await StatsApiClient.fetchTeamStats();
    const characters = StatsApiClient.extractCharacters(teamStats);
    
    return NextResponse.json({
      success: true,
      data: {
        teamStats,
        characters,
        count: characters.length,
      },
    });
  } catch (error) {
    console.error("Error fetching team stats:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
