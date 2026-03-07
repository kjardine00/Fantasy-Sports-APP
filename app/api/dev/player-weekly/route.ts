import { NextResponse } from "next/server";
import { requireDevUser } from "@/lib/dev-auth";
import { insertManyWithServiceRole } from "@/lib/database/queries/player_weekly_queries";
import { buildPlayerWeeklyFromRowToPlayerMap } from "@/lib/services/player/player_weekly_service";

type Body = {
  week_number?: number;
  selected_match_id?: string;
  row_to_player_map?: Record<string, string>;
  current_parsed_games?: Record<string, Record<string, string | number>[]>;
};

/**
 * POST /api/dev/player-weekly
 * Phase 5.3: Aggregate stats per (Character Name, Team) from rowToPlayerMap + currentParsedGames,
 * then insert player_weekly rows for the given week. Uses insert (no unique on player_id,week_number).
 * Body: { week_number, selected_match_id, row_to_player_map, current_parsed_games }
 */
export async function POST(request: Request) {
  const forbidden = await requireDevUser();
  if (forbidden) return forbidden;
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const weekNumber =
    typeof body.week_number === "number" && body.week_number >= 1
      ? body.week_number
      : null;
  const selectedMatchId =
    typeof body.selected_match_id === "string" ? body.selected_match_id : "";
  const rowToPlayerMap =
    body.row_to_player_map && typeof body.row_to_player_map === "object"
      ? body.row_to_player_map
      : {};
  const currentParsedGames =
    body.current_parsed_games &&
    typeof body.current_parsed_games === "object"
      ? body.current_parsed_games
      : {};

  if (weekNumber == null) {
    return NextResponse.json(
      { success: false, error: "week_number (1–7) is required" },
      { status: 400 }
    );
  }
  if (!selectedMatchId) {
    return NextResponse.json(
      { success: false, error: "selected_match_id is required" },
      { status: 400 }
    );
  }

  const rows = buildPlayerWeeklyFromRowToPlayerMap(
    currentParsedGames,
    rowToPlayerMap,
    selectedMatchId,
    weekNumber
  );

  if (rows.length === 0) {
    return NextResponse.json({
      success: true,
      data: [],
      count: 0,
    });
  }

  const result = await insertManyWithServiceRole(rows);
  if (result.error) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    data: result.data ?? [],
    count: (result.data ?? []).length,
  });
}
