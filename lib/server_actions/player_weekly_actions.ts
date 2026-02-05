"use server";

import { requireAuth } from "../contexts/UserContext";
import { getByPlayerIdsAndWeek } from "../database/queries/player_weekly_queries";
import { PlayerWeekly } from "../types";
import { Result } from "../types";

/**
 * Get player_weekly rows for the given player IDs and week number.
 * Used by roster/set-lineup to show weekly stats for the selected week.
 * Returns array; client can key by player_id when building props.
 */
export async function getPlayerWeeklyByPlayerIdsAndWeekAction(
  playerIds: string[],
  weekNumber: number
): Promise<Result<PlayerWeekly[]>> {
  await requireAuth();

  const result = await getByPlayerIdsAndWeek(playerIds, weekNumber);
  if (result.error) {
    console.error("Failed to fetch player_weekly by player IDs and week:", result.error);
    return result;
  }

  return result;
}
