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
 */
export async function getEnrichedRosterForWeekAction(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<EnrichedRosterPlayer[]>> {
  await requireAuth();

  const rosterResult = await TeamService.getRosterForWeek(leagueId, userId, weekNumber);
  if (rosterResult.error || !rosterResult.data) {
    console.error("Failed to fetch roster for week:", rosterResult.error);
    return { error: rosterResult.error, data: undefined };
  }

  const enrichedResult = await PlayerService.enrichRosterData(rosterResult.data);
  if (enrichedResult.error || !enrichedResult.data) {
    console.error("Failed to enrich roster data:", enrichedResult.error);
    return { error: enrichedResult.error, data: undefined };
  }

  return enrichedResult;
}

/**
 * Get all enriched rosters organized by week number
 * Returns an array where index = week number
 */
export async function getAllEnrichedRostersByWeekAction(
  leagueId: string,
  userId: string,
  maxWeeks: number = 20
): Promise<Result<EnrichedRosterPlayer[][]>> {
  await requireAuth();

  const rostersResult = await TeamService.getAllRostersByWeek(leagueId, userId, maxWeeks);
  if (rostersResult.error || !rostersResult.data) {
    console.error("Failed to fetch all rosters by week:", rostersResult.error);
    return { error: rostersResult.error, data: undefined };
  }

  // Enrich all rosters
  const enrichedRosters: EnrichedRosterPlayer[][] = [];
  for (let week = 1; week <= maxWeeks; week++) {
    const weekRoster = rostersResult.data[week];
    if (weekRoster) {
      const enrichedResult = await PlayerService.enrichRosterData(weekRoster);
      if (enrichedResult.error || !enrichedResult.data) {
        console.error(`Failed to enrich roster for week ${week}:`, enrichedResult.error);
        return { error: enrichedResult.error, data: undefined };
      }
      enrichedRosters[week] = enrichedResult.data;
    }
  }

  return { error: undefined, data: enrichedRosters };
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
