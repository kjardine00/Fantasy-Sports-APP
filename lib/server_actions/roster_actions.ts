"use server";

import { requireAuth } from "../contexts/UserContext";
import { TeamService } from "../services/team/team_service";
import { PlayerService } from "../services/player/player_service";
import { Result } from "../types";
import { Roster, RosterSnapshot } from "../types";
import { EnrichedRosterPlayer } from "../types/player_types";

export async function updateRosterAction(
  updates: Array<{
    id: string;
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<Roster[]>> {
  // Require authentication
  await requireAuth();

  // console.log("pre db transaction updates: ", updates);

  const result = await TeamService.updateRoster(updates);
  if (result.error || !result.data) {
    console.error("Failed to update roster:", result.error);
    return result;
  }

  // console.log("post db transaction result: ", result.data);

  return result;
}

/**
 * Get roster for a specific week
 * Falls back to base roster (all benched) if no snapshot exists
 */
export async function getRosterForWeekAction(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<Roster[]>> {
  await requireAuth();

  const result = await TeamService.getRosterForWeek(leagueId, userId, weekNumber);
  if (result.error || !result.data) {
    console.error("Failed to fetch roster for week:", result.error);
    return result;
  }

  return result;
}

/**
 * Get enriched roster for a specific week
 * Falls back to base roster (all benched) if no snapshot exists
 * OPTIMIZED: Uses single query with joins (roster_snapshots → players → real_teams)
 */
export async function getEnrichedRosterForWeekAction(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<EnrichedRosterPlayer[]>> {
  await requireAuth();

  const result = await TeamService.getEnrichedRosterForWeek(leagueId, userId, weekNumber);
  if (result.error || !result.data) {
    console.error("Failed to fetch enriched roster for week:", result.error);
    return { error: result.error, data: null };
  }

  return result;
}

/**
 * Get all enriched rosters organized by week number
 * Returns an array where index = week number
 * OPTIMIZED: Batches all player enrichment into a single query instead of N queries
 */
export async function getAllEnrichedRostersByWeekAction(
  leagueId: string,
  userId: string,
  maxWeeks: number = 7
): Promise<Result<EnrichedRosterPlayer[][]>> {
  await requireAuth();

  const rostersResult = await TeamService.getAllRostersByWeek(leagueId, userId, maxWeeks);
  if (rostersResult.error || !rostersResult.data) {
    console.error("Failed to fetch all rosters by week:", rostersResult.error);
    return { error: rostersResult.error, data: null };
  }

  // Collect all unique player IDs from all weeks
  const allPlayerIds = new Set<string>();
  for (let week = 1; week <= maxWeeks; week++) {
    const weekRoster = rostersResult.data[week];
    if (weekRoster) {
      weekRoster.forEach((roster) => {
        if (roster.player_id) {
          allPlayerIds.add(roster.player_id);
        }
      });
    }
  }

  // Fetch all players with teams in a single query (OPTIMIZED)
  const enrichedPlayersResult = await PlayerService.getEnrichedPlayers(Array.from(allPlayerIds));
  if (enrichedPlayersResult.error || !enrichedPlayersResult.data) {
    console.error("Failed to fetch enriched players:", enrichedPlayersResult.error);
    return { error: enrichedPlayersResult.error, data: null };
  }

  // Create a map for O(1) lookup
  const playerMap = new Map(enrichedPlayersResult.data.map((p) => [p.id, p]));

  // Enrich all rosters using the pre-fetched player data.
  // Build a dense array (index 0 unused, indices 1..maxWeeks = week data) so serialization
  // to the client preserves all weeks; sparse arrays can serialize as objects and break the client.
  const enrichedRosters: EnrichedRosterPlayer[][] = [];
  enrichedRosters[0] = []; // placeholder so array is dense from index 0
  for (let week = 1; week <= maxWeeks; week++) {
    const weekRoster = rostersResult.data[week];
    enrichedRosters[week] = weekRoster
      ? weekRoster.map((roster) => ({
          ...roster,
          player: roster.player_id ? playerMap.get(roster.player_id) || null : null,
        }))
      : [];
  }

  return { error: null, data: enrichedRosters };
}

/**
 * Update roster snapshot for a specific week
 */
export async function updateRosterSnapshotAction(
  leagueId: string,
  userId: string,
  weekNumber: number,
  updates: Array<{
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<RosterSnapshot[]>> {
  await requireAuth();

  const result = await TeamService.saveRosterSnapshot(
    leagueId,
    userId,
    weekNumber,
    updates
  );
  
  if (result.error || !result.data) {
    console.error("Failed to update roster snapshot:", result.error);
    return result;
  }

  return result;
}

/**
 * Copy roster snapshot from the previous week into the given week.
 * Writes new roster_snapshots rows for the target week with the same lineup as (weekNumber - 1).
 */
export async function copyLastWeekRosterAction(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
  await requireAuth();

  const result = await TeamService.copyRosterFromPreviousWeek(
    leagueId,
    userId,
    weekNumber
  );

  if (result.error || !result.data) {
    console.error("Failed to copy last week roster:", result.error);
    return result;
  }

  return result;
}
