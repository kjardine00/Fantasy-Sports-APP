import { NextRequest, NextResponse } from "next/server";
import {
  fetchMatches,
  fetchMatchesAfter,
  fetchMatchesAfterWithStatsComplete,
} from "@/app/api/matches/requests/matches";

/**
 * GET /api/matches
 * Proxies twitchassblast.com/api/data/matches for browser/CORS.
 * Query:
 *   ?after=ISO_DATE — optional; only matches with scheduledDate > after
 *   ?statsComplete=true — optional; only matches with statsComplete === true
 */
export async function GET(request: NextRequest) {
  try {
    const after = request.nextUrl.searchParams.get("after");
    const statsCompleteOnly =
      request.nextUrl.searchParams.get("statsComplete") === "true";

    let matches = after
      ? await fetchMatchesAfter(after)
      : await fetchMatches();
    if (statsCompleteOnly) {
      matches = matches.filter((m) => m.statsComplete === true);
    }
    return NextResponse.json({ success: true, data: matches });
  } catch (error) {
    console.error("Failed to fetch matches:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to fetch matches",
      },
      { status: 500 }
    );
  }
}
