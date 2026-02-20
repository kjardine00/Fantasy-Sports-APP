"use server";

import { requireAuth } from "../contexts/UserContext";
import { TeamService } from "../services/team/team_service";
import { PlayerService } from "../services/player/player_service";
import { MembersService } from "../services/league/members_service";
import { Result } from "../types";
import { Roster, RosterSnapshot } from "../types";
import { EnrichedRosterPlayer } from "../types/player_types";

/** Fisher–Yates shuffle. */
function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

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

/**
 * Commissioner-only: set a random lineup for a member for the given week.
 * Uses 1 pitcher, (startingPlayers - 1) batting slots, rest on bench.
 * Persists to roster_snapshots for the given week.
 */
export async function setRandomLineupForMemberAction(
  leagueId: string,
  memberUserId: string,
  weekNumber: number,
  startingPlayers: number
): Promise<Result<RosterSnapshot[]>> {
  const { user } = await requireAuth();

  const memberResult = await MembersService.getLeagueMember(leagueId, user.id);
  if (memberResult.error || !memberResult.data) {
    return { error: memberResult.error ?? "League member not found", data: null };
  }
  if (memberResult.data.role !== "commissioner") {
    return { error: "Only the league commissioner can set a random lineup for another team", data: null };
  }

  const rosterResult = await TeamService.getEnrichedRosterForWeek(
    leagueId,
    memberUserId,
    weekNumber
  );
  if (rosterResult.error || !rosterResult.data) {
    console.error("Failed to fetch roster for random lineup:", rosterResult.error);
    return { error: rosterResult.error ?? "Failed to fetch roster", data: null };
  }

  const players = rosterResult.data.filter((r) => r.player_id != null && r.player != null);
  if (players.length === 0) {
    return { error: "No players on roster to assign", data: null };
  }

  const battingSlotsCount = Math.max(0, startingPlayers - 1);
  const shuffled = shuffle(players);

  const updates: Array<{
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }> = [];

  if (shuffled.length > 0) {
    updates.push({
      player_id: shuffled[0].player_id,
      slot_role: "Pitcher",
      slot_number: 0,
    });
  }
  for (let i = 0; i < battingSlotsCount && i + 1 < shuffled.length; i++) {
    updates.push({
      player_id: shuffled[i + 1].player_id,
      slot_role: "Active",
      slot_number: i,
    });
  }
  for (let i = 1 + battingSlotsCount; i < shuffled.length; i++) {
    updates.push({
      player_id: shuffled[i].player_id,
      slot_role: "Bench",
      slot_number: null,
    });
  }

  const result = await TeamService.saveRosterSnapshot(
    leagueId,
    memberUserId,
    weekNumber,
    updates
  );

  if (result.error || !result.data) {
    console.error("Failed to save random lineup snapshot:", result.error);
    return result;
  }

  return result;
}
