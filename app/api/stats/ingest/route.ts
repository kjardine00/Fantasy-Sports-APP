import { NextResponse } from "next/server";
import { StatsIngestionService } from "@/lib/services/stats/stats_ingestion_service";

export async function POST() {
  try {
    const result = await StatsIngestionService.fetchAndStoreCumulativeStats();
    
    if (result.error) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        stored: result.data?.stored || 0,
        characterCount: result.data?.characters.length || 0,
      },
    });
  } catch (error) {
    console.error("Error ingesting stats:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
