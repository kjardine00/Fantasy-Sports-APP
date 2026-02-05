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
  findByTeamAndWeekWithPlayersAndTeams,
  upsertRosterSnapshots,
} from "@/lib/database/queries/roster_snapshots_queries";
import { EnrichedRosterPlayer, EnrichedPlayer } from "@/lib/types/player_types";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import { PlayerService } from "@/lib/services/player/player_service";
import { getCharacterData } from "@/lib/constants/character-data";
import { getJerseyIcon, getPlayerIcon } from "@/lib/constants/assets";
import { getRealTeamLogo } from "@/lib/constants/real-team-assets";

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

/**
 * Get enriched roster for a specific week with player and team data
 * OPTIMIZED: Single query joins roster_snapshots → players → real_teams
 * Falls back to base roster (all benched) if no snapshot exists
 */
static async getEnrichedRosterForWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<EnrichedRosterPlayer[]>> {
  // Try to fetch snapshot with full player and team data in one query
  const snapshotsResult = await findByTeamAndWeekWithPlayersAndTeams(
    leagueId,
    userId,
    weekNumber
  );

  if (snapshotsResult.error) {
    return failure(snapshotsResult.error);
  }

  const weekSnapshots = snapshotsResult.data ?? [];

  if (weekSnapshots.length > 0) {
    // Base roster has round/pick_number; snapshots do not. Fetch once and look up by player_id.
    const baseRosterResult = await findTeamByLeagueIdAndUserId(leagueId, userId);
    const rosterByPlayerId = new Map<string, { round: number | null; pick_number: number | null }>();
    if (baseRosterResult.data) {
      baseRosterResult.data.forEach((r) => {
        rosterByPlayerId.set(r.player_id ?? "", {
          round: r.round ?? null,
          pick_number: r.pick_number ?? null,
        });
      });
    }

    // We have snapshots - transform to EnrichedRosterPlayer format
    const enrichedRoster: EnrichedRosterPlayer[] = weekSnapshots.map((snapshot: any) => {
      const player = snapshot.players;
      // Handle Supabase's nested structure - real_teams can be an array or single object
      const team = player?.real_teams 
        ? (Array.isArray(player.real_teams) ? player.real_teams[0] : player.real_teams)
        : null;

      const draftInfo = rosterByPlayerId.get(snapshot.player_id) ?? { round: null, pick_number: null };

      // Convert snapshot to Roster format (round/pick_number from base roster)
      const roster: Roster = {
        id: snapshot.id,
        league_id: snapshot.league_id,
        user_id: snapshot.user_id,
        player_id: snapshot.player_id,
        slot_role: snapshot.slot_role,
        slot_number: snapshot.slot_number,
        pick_number: draftInfo.pick_number,
        round: draftInfo.round,
        locked: snapshot.locked ?? false,
        locked_at: snapshot.locked_at,
        locked_for_week: snapshot.week_number,
        created_at: snapshot.created_at,
        updated_at: snapshot.created_at,
      };

      // Enrich player data if available
      let enrichedPlayer: EnrichedPlayer | null = null;
      if (player) {
        const characterData = getCharacterData(player.name);
        
        enrichedPlayer = {
          id: player.id!,
          team_id: player.team_id || "",
          character_icon: getPlayerIcon(player.name) || "",
          team_name: team?.name,
          team_jersey_icon: team?.name
            ? getJerseyIcon(team.name) || undefined
            : undefined,
          team_abbrev: undefined,
          team_logo: team?.name ? getRealTeamLogo(team.name) ?? undefined : undefined,
          ...characterData,
          name: player.name,
        };
      }

      return {
        ...roster,
        player: enrichedPlayer,
      };
    });

    return success(enrichedRoster);
  } else {
    // No roster_snapshots for this week: show base roster (from rosters table) with everyone on bench.
    // User sees all their drafted players on bench until they save a lineup (which creates roster_snapshots).
    const baseRosterResult = await findTeamByLeagueIdAndUserId(leagueId, userId);
    if (baseRosterResult.error || !baseRosterResult.data) {
      return failure(baseRosterResult.error || "Failed to fetch base roster");
    }

    // Convert to bench roster format
    const benchRoster: Roster[] = baseRosterResult.data.map((r) => ({
      ...r,
      slot_role: "Bench",
      slot_number: null,
    }));

    // Enrich the base roster
    const enrichedResult = await PlayerService.enrichRosterData(benchRoster);
    if (enrichedResult.error || !enrichedResult.data) {
      return failure(enrichedResult.error || "Failed to enrich roster data");
    }

    return enrichedResult;
  }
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
  maxWeeks: number = 7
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
      // No roster_snapshots for this week: use base roster (rosters table) with everyone benched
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

/**
 * Copy roster snapshot from the previous week into the target week.
 * Fetches (weekNumber - 1) snapshots and upserts them with week_number = weekNumber.
 */
static async copyRosterFromPreviousWeek(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
  if (weekNumber <= 1) {
    return failure("No previous week to copy from");
  }

  const prevResult = await findRosterSnapshotByWeek(leagueId, userId, weekNumber - 1);
  if (prevResult.error) {
    return failure(prevResult.error);
  }

  const prevSnapshots = (prevResult.data ?? []).filter(
    (s) => s.player_id != null
  );
  if (prevSnapshots.length === 0) {
    return failure("Previous week has no lineup to copy");
  }

  const snapshots = prevSnapshots.map((s) => ({
    league_id: leagueId,
    user_id: userId,
    week_number: weekNumber,
    player_id: s.player_id!,
    slot_role: s.slot_role ?? "Bench",
    slot_number: s.slot_number,
  }));

  const result = await upsertRosterSnapshots(snapshots);
  if (result.error || !result.data) {
    console.error("❌ Failed to copy roster snapshot: " + result.error);
    return failure(result.error || "Failed to copy roster snapshot");
  }
  return success(result.data);
}
}

