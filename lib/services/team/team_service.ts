import { Result, success, failure, RosterSnapshot } from "@/lib/types";
import { findWeek } from "@/lib/database/queries/week_queries";
import { Week, Roster } from "@/lib/types";
import {
  findTeamByLeagueIdAndUserId,
  updateRosterEntries,
} from "@/lib/database/queries/roster_queries";
import {
  findByTeam as findRosterSnapshotsByTeam,
  findByTeamAndWeek as findRosterSnapshotByWeek,
  findByTeamAndWeekWithPlayers,
  upsertRosterSnapshots,
} from "@/lib/database/queries/roster_snapshots_queries";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";

// Emojis for logging : ❌ ✅ ⚠️ 💾s

export class TeamService {
  static async getWeek(): Promise<Result<Week>> {
    const result = await findWeek();
    if (result.error || !result.data) {
      console.error("❌ Failed to fetch week: " + result.error);
      return failure(result.error || "Failed to fetch week");
    }
    return success(result.data);
  }
/**
 * Get roster for a specific week
 * Falls back to base roster (all benched) if no snapshot exists
 * OPTIMIZED: Fetches base roster and snapshot in parallel
 */
static async getRosterForWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<Roster[]>> {
  // Fetch base roster and snapshot in parallel (OPTIMIZED)
  const [baseRosterResult, snapshotsResult] = await Promise.all([
    findTeamByLeagueIdAndUserId(leagueId, userId),
    findRosterSnapshotByWeek(leagueId, userId, weekNumber),
  ]);

  if (baseRosterResult.error || !baseRosterResult.data) {
    return failure(baseRosterResult.error || "Failed to fetch base roster");
  }

  if (snapshotsResult.error) {
    return failure(snapshotsResult.error);
  }

  const weekSnapshots = snapshotsResult.data ?? [];

  if (weekSnapshots.length > 0) {
    // Convert snapshots to roster format
    const rosterForWeek: Roster[] = weekSnapshots.map((snapshot) => ({
      id: snapshot.id,
      league_id: snapshot.league_id,
      user_id: snapshot.user_id,
      player_id: snapshot.player_id,
      slot_role: snapshot.slot_role,
      slot_number: snapshot.slot_number,
      pick_number: null,
      round: null,
      locked: snapshot.locked ?? false,
      locked_at: snapshot.locked_at,
      locked_for_week: snapshot.week_number,
      created_at: snapshot.created_at,
      updated_at: snapshot.created_at,
    }));
    
    return success(rosterForWeek);
  } else {
    // No snapshot - return base roster as bench
    const benchRoster: Roster[] = baseRosterResult.data.map((r) => ({
      ...r,
      slot_role: "Bench",
      slot_number: null,
    }));
    
    return success(benchRoster);
  }
}

/**
 * Get lightweight roster display data for a specific week
 * Uses join query to fetch only needed fields (no enrichment)
 */
static async getRosterDisplayForWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterDisplayPlayer[]>> {
  const result = await findByTeamAndWeekWithPlayers(leagueId, userId, weekNumber);
  
  if (result.error || !result.data) {
    return failure(result.error || "Failed to fetch roster display");
  }

  return success(result.data);
}

// Keep existing getRoster for backward compatibility (returns base roster)
static async getRoster(
  leagueId: string,
  userId: string
): Promise<Result<Roster[]>> {
  const result = await findTeamByLeagueIdAndUserId(leagueId, userId);
  if (result.error || !result.data) {
    console.error("❌ Failed to fetch roster: " + result.error);
    return failure(result.error || "Failed to fetch roster");
  }
  return success(result.data);
}

static async updateRoster(
  updates: Array<{
    id: string;
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<Roster[]>> {
  const result = await updateRosterEntries(updates);
  if (result.error || !result.data) {
    console.error("❌ Failed to update roster: " + result.error);
    return failure(result.error || "Failed to update roster");
  }
  return success(result.data);
}

/**
 * Get all roster snapshots organized by week number
 * Returns an array where index = week number, with base roster as fallback for weeks without snapshots
 */
static async getAllRostersByWeek(
  leagueId: string,
  userId: string,
  maxWeeks: number = 20
): Promise<Result<Roster[][]>> {
  // Fetch base roster (all players on the team)
  const baseRosterResult = await findTeamByLeagueIdAndUserId(leagueId, userId);
  if (baseRosterResult.error || !baseRosterResult.data) {
    return failure(baseRosterResult.error || "Failed to fetch base roster");
  }

  // Fetch all snapshots
  const snapshotsResult = await findRosterSnapshotsByTeam(leagueId, userId);
  if (snapshotsResult.error) {
    return failure(snapshotsResult.error);
  }

  const snapshots = snapshotsResult.data ?? [];
  
  // Organize snapshots by week number
  const snapshotsByWeek = new Map<number, RosterSnapshot[]>();
  snapshots.forEach((snapshot) => {
    const week = snapshot.week_number;
    if (!snapshotsByWeek.has(week)) {
      snapshotsByWeek.set(week, []);
    }
    snapshotsByWeek.get(week)!.push(snapshot);
  });

  // Build weekly roster array
  const weeklyRosters: Roster[][] = [];
  
  // Initialize array with base roster (all benched) for all weeks
  const baseBenchRoster: Roster[] = baseRosterResult.data.map((r) => ({
    ...r,
    slot_role: "Bench",
    slot_number: null,
  }));

  for (let week = 1; week <= maxWeeks; week++) {
    const weekSnapshots = snapshotsByWeek.get(week);
    
    if (weekSnapshots && weekSnapshots.length > 0) {
      // Convert snapshots to roster format
      const rosterForWeek: Roster[] = weekSnapshots.map((snapshot) => ({
        id: snapshot.id,
        league_id: snapshot.league_id,
        user_id: snapshot.user_id,
        player_id: snapshot.player_id,
        slot_role: snapshot.slot_role,
        slot_number: snapshot.slot_number,
        pick_number: null,
        round: null,
        locked: snapshot.locked ?? false,
        locked_at: snapshot.locked_at,
        locked_for_week: snapshot.week_number,
        created_at: snapshot.created_at,
        updated_at: snapshot.created_at,
      }));
      
      weeklyRosters[week] = rosterForWeek;
    } else {
      // No snapshot for this week - use base roster as bench
      weeklyRosters[week] = baseBenchRoster.map((r) => ({ ...r }));
    }
  }

  return success(weeklyRosters);
}

/**
 * Save roster snapshot for a specific week
 * Filters out updates with null player_id since snapshots require a player_id
 */
static async saveRosterSnapshot(
  leagueId: string,
  userId: string,
  weekNumber: number,
  updates: Array<{
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<RosterSnapshot[]>> {
  // Filter out updates with null player_id (snapshots require a player_id)
  const validUpdates = updates.filter(update => update.player_id !== null);
  
  if (validUpdates.length === 0) {
    return failure("No valid updates provided (all player_ids are null)");
  }

  const snapshots = validUpdates.map((update) => ({
    league_id: leagueId,
    user_id: userId,
    week_number: weekNumber,
    player_id: update.player_id!, // Non-null assertion since we filtered
    slot_role: update.slot_role,
    slot_number: update.slot_number,
  }));

  const result = await upsertRosterSnapshots(snapshots);
  if (result.error || !result.data) {
    console.error("❌ Failed to save roster snapshot: " + result.error);
    return failure(result.error || "Failed to save roster snapshot");
  }
  return success(result.data);
}
}

