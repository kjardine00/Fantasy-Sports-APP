import { NextRequest, NextResponse } from "next/server";
import { fetchMatchByMatchId } from "@/app/api/matches/requests/matches-matchId";

/**
 * GET /api/matches/[matchId]
 * Proxies twitchassblast.com/api/data/matches/{matchId} for browser/CORS.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const { matchId } = await params;
    if (!matchId) {
      return NextResponse.json(
        { success: false, error: "matchId required" },
        { status: 400 }
      );
    }
    if (matchId === "sample") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Use GET /api/matches/sample for the file-based sample, not /api/matches/sample as a match ID.",
        },
        { status: 400 }
      );
    }
    const match = await fetchMatchByMatchId(matchId);
    return NextResponse.json({ success: true, data: match });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch match";
    console.error("Failed to fetch match:", error);
    const isNotFound =
      message.includes("not found") ||
      message.includes("no longer available") ||
      message.includes("API returned 400") ||
      message.includes("API returned 404");
    return NextResponse.json(
      { success: false, error: message },
      { status: isNotFound ? 404 : 500 }
    );
  }
}
