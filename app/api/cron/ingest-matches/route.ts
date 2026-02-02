import { NextRequest, NextResponse } from "next/server";
import { fetchMatchesAfterWithStatsComplete } from "@/app/api/matches/requests/matches";
import { fetchMatchByMatchId } from "@/app/api/matches/requests/matches-matchId";
import { matchResponseToParsedGames } from "@/app/api/matches/csv-parser";
import { getLatestCreatedAtWithServiceRole } from "@/lib/database/queries/player_weekly_queries";
import { ingestFromParsedMatchGames } from "@/lib/services/player/player_weekly_service";
import type { ParsedMatchGames } from "@/lib/services/player/player_weekly_service";
import { calculateWeekNumber } from "@/lib/services/stats/week-calculator";

/**
 * Cron: Ingest match game data into player_weekly.
 * Flow (per API Plan):
 * 1. Fetch latest entry from player_weekly (max created_at) as cutoff
 * 2. Fetch matches from API
 * 3–4. Filter to matches with scheduledDate > cutoff, get matchIds
 * 5. For each matchId, fetch match detail (games: game1, game2, game3)
 * 6. Parse CSV for each game
 * 7. Insert parsed data into player_weekly
 *
 * Disabled unless CRON_MATCHES_INGEST_ENABLED is "true".
 */
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret) {
    console.error("CRON_SECRET is not set");
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  if (authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const enabled = process.env.CRON_MATCHES_INGEST_ENABLED === "true";
  if (!enabled) {
    return NextResponse.json({
      success: true,
      enabled: false,
      message: "Match ingest cron is disabled. Set CRON_MATCHES_INGEST_ENABLED=true to enable.",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    // 1. Latest entry from player_weekly (cutoff for scheduledDate)
    const latestResult = await getLatestCreatedAtWithServiceRole();
    if (latestResult.error) {
      throw new Error(latestResult.error);
    }
    const cutoff =
      latestResult.data ??
      process.env.CRON_MATCHES_INGEST_AFTER_DATE ??
      "2000-01-01T00:00:00Z";

    // 2–4. Fetch matches with scheduledDate > cutoff and statsComplete === true
    const matches = await fetchMatchesAfterWithStatsComplete(cutoff);
    let processed = 0;
    let totalInserted = 0;
    const errors: string[] = [];

    for (const match of matches) {
      try {
        // 5. Fetch match detail (games: game1, game2, game3)
        const matchDetail = await fetchMatchByMatchId(match.matchId);
        // 6. Parse CSV for each game
        const parsed = matchResponseToParsedGames(
          matchDetail as Parameters<typeof matchResponseToParsedGames>[0]
        ) as ParsedMatchGames;
        if (Object.keys(parsed).length === 0) {
          continue;
        }
        // Week from match scheduled date
        const weekNumber = calculateWeekNumber(match.scheduledDate);
        if (weekNumber === null) {
          errors.push(
            `Match ${match.matchId}: scheduledDate ${match.scheduledDate} is before season start, skipped`
          );
          continue;
        }
        // 7. Insert into player_weekly
        const ingestResult = await ingestFromParsedMatchGames(
          parsed,
          weekNumber
        );
        if (ingestResult.error) {
          errors.push(`Match ${match.matchId}: ${ingestResult.error}`);
          continue;
        }
        processed += 1;
        totalInserted += ingestResult.data?.inserted ?? 0;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : String(err);
        errors.push(`Match ${match.matchId}: ${msg}`);
      }
    }

    return NextResponse.json({
      success: true,
      enabled: true,
      cutoff,
      matchesAfterCutoff: matches.length,
      processed,
      totalInserted,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error in ingest-matches cron job:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
