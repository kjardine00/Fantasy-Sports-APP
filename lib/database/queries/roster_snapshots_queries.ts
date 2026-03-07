import { createClient, createServiceRoleClient } from '@/lib/database/server'
import { TABLES } from '@/lib/database/tables'
import { RosterSnapshot, Player, RealTeam } from '@/lib/types'
import { Result, failure, success } from '@/lib/types'

/**
 * Find all roster snapshots for a team (all weeks)
 */
export async function findByTeam(
    leagueId: string, 
    userId: string
): Promise<Result<RosterSnapshot[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.ROSTER_SNAPSHOTS)
        .select('*')
        .eq('league_id', leagueId)
        .eq('user_id', userId)
        .order('week_number', { ascending: true });

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

/**
 * Find all roster snapshots for a team using service role (bypasses RLS).
 * Used by accept-trade to read both proposer and recipient snapshots.
 */
export async function findByTeamServiceRole(
  leagueId: string,
  userId: string
): Promise<Result<RosterSnapshot[]>> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .select('*')
    .eq('league_id', leagueId)
    .eq('user_id', userId)
    .order('week_number', { ascending: true });

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

/**
 * Find roster snapshots for a specific week
 */
export async function findByTeamAndWeek(
    leagueId: string,
    userId: string,
    weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from(TABLES.ROSTER_SNAPSHOTS)
        .select('*')
        .eq('league_id', leagueId)
        .eq('user_id', userId)
        .eq('week_number', weekNumber)
        .order('slot_number', { ascending: true, nullsFirst: true });

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

/**
 * Find roster snapshots for a specific week using service role (bypasses RLS).
 * Used by cron copy-last-week when advancing weeks.
 */
export async function findByTeamAndWeekServiceRole(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<RosterSnapshot[]>> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .select("*")
    .eq("league_id", leagueId)
    .eq("user_id", userId)
    .eq("week_number", weekNumber)
    .order("slot_number", { ascending: true, nullsFirst: true });

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

/**
 * Find roster snapshots for a specific week with player data (lightweight join)
 * Only fetches the fields needed for roster display
 */
export async function findByTeamAndWeekWithPlayers(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<Array<{
  player_id: string | null;
  slot_role: string | null;
  slot_number: number | null;
  player_points: number | null;
  player_name: string | null;
  player_nickname: string | null;
  player_team: string | null;
  player_team_id: string | null;
}>>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .select(`
      player_id,
      slot_role,
      slot_number,
      player_points,
      players:player_id (
        name,
        nickname,
        team,
        team_id
      )
    `)
    .eq('league_id', leagueId)
    .eq('user_id', userId)
    .eq('week_number', weekNumber)
    .order('slot_number', { ascending: true, nullsFirst: true });

  if (error) {
    return failure(error.message);
  }

  // Transform the nested structure to flat structure
  const transformed = (data ?? []).map((item: any) => ({
    player_id: item.player_id,
    slot_role: item.slot_role,
    slot_number: item.slot_number,
    player_points: item.player_points,
    player_name: item.players?.name || null,
    player_nickname: item.players?.nickname ?? null,
    player_team: item.players?.team || null,
    player_team_id: item.players?.team_id || null,
  }));

  return success(transformed);
}

/**
 * Find roster snapshots for a specific week with full player and team data joined
 * OPTIMIZED: Single query joins roster_snapshots → players → real_teams
 * Returns all roster snapshot fields plus complete player and team data
 */
export async function findByTeamAndWeekWithPlayersAndTeams(
  leagueId: string,
  userId: string,
  weekNumber: number
): Promise<Result<Array<RosterSnapshot & {
  players: (Player & {
    real_teams: RealTeam | null;
  }) | null;
}>>> {
  const supabase = await createClient();
  // Select only real_teams columns that exist in the DB (no logo/jersey - use real-team-assets by name)
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .select(`
      *,
      players:player_id (
        *,
        real_teams!players_team_id_fkey (
          id,
          name,
          manager
        )
      )
    `)
    .eq('league_id', leagueId)
    .eq('user_id', userId)
    .eq('week_number', weekNumber)
    .order('slot_number', { ascending: true, nullsFirst: true });

  if (error) {
    return failure(error.message);
  }

  return success(data ?? []);
}

/**
 * Upsert a single roster snapshot
 * Uses the unique constraint on (league_id, user_id, week_number, player_id)
 * If a snapshot exists, it will be updated; otherwise, a new one will be inserted
 */
export async function upsertRosterSnapshot(
    snapshot: {
        league_id: string;
        user_id: string;
        week_number: number;
        player_id: string;
        slot_role: string;
        slot_number: number | null;
    }
): Promise<Result<RosterSnapshot>> {
    const supabase = await createClient();
    
    const { data, error } = await supabase
        .from(TABLES.ROSTER_SNAPSHOTS)
        .upsert({
            ...snapshot,
            created_at: new Date().toISOString(),
        }, {
            onConflict: 'league_id,user_id,week_number,player_id',
            ignoreDuplicates: false,
        })
        .select()
        .single();
    
    if (error) {
        return failure(error.message);
    }
    return success(data);
}

/**
 * Upsert multiple roster snapshots in a batch operation
 * Uses the unique constraint on (league_id, user_id, week_number, player_id)
 */
export async function upsertRosterSnapshots(
    snapshots: Array<{
        league_id: string;
        user_id: string;
        week_number: number;
        player_id: string;
        slot_role: string;
        slot_number: number | null;
    }>
): Promise<Result<RosterSnapshot[]>> {
    const supabase = await createClient();
    
    const now = new Date().toISOString();
    const { data, error } = await supabase
        .from(TABLES.ROSTER_SNAPSHOTS)
        .upsert(
            snapshots.map(snapshot => ({
                ...snapshot,
                created_at: now,
            })),
            {
                onConflict: 'league_id,user_id,week_number,player_id',
                ignoreDuplicates: false,
            }
        )
        .select();

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

/**
 * Returns true if any roster_snapshot for this league + week has locked = true.
 */
export async function isWeekLocked(
  leagueId: string,
  weekNumber: number
): Promise<Result<boolean>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .select("id")
    .eq("league_id", leagueId)
    .eq("week_number", weekNumber)
    .eq("locked", true)
    .limit(1);

  if (error) {
    return failure(error.message);
  }
  return success((data?.length ?? 0) > 0);
}

/**
 * Delete a single roster snapshot by (league_id, user_id, week_number, player_id).
 */
export async function deleteOne(
  leagueId: string,
  userId: string,
  weekNumber: number,
  playerId: string
): Promise<Result<void>> {
  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .delete()
    .eq("league_id", leagueId)
    .eq("user_id", userId)
    .eq("week_number", weekNumber)
    .eq("player_id", playerId);

  if (error) {
    return failure(error.message);
  }
  return success(undefined);
}

/**
 * Delete a single roster snapshot using service role (bypasses RLS).
 */
export async function deleteOneServiceRole(
  leagueId: string,
  userId: string,
  weekNumber: number,
  playerId: string
): Promise<Result<void>> {
  const supabase = createServiceRoleClient();
  const { error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .delete()
    .eq("league_id", leagueId)
    .eq("user_id", userId)
    .eq("week_number", weekNumber)
    .eq("player_id", playerId);

  if (error) {
    return failure(error.message);
  }
  return success(undefined);
}

/**
 * Upsert multiple roster snapshots using service role (bypasses RLS).
 */
export async function upsertRosterSnapshotsServiceRole(
  snapshots: Array<{
    league_id: string;
    user_id: string;
    week_number: number;
    player_id: string;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<RosterSnapshot[]>> {
  const supabase = createServiceRoleClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from(TABLES.ROSTER_SNAPSHOTS)
    .upsert(
      snapshots.map((s) => ({ ...s, created_at: now })),
      {
        onConflict: 'league_id,user_id,week_number,player_id',
        ignoreDuplicates: false,
      }
    )
    .select();

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

/**
 * Delete all roster snapshots for a specific week
 * Useful for resetting a week's lineup
 */
export async function deleteByTeamAndWeek(
    leagueId: string,
    userId: string,
    weekNumber: number
): Promise<Result<void>> {
    const supabase = await createClient();
    const { error } = await supabase
        .from(TABLES.ROSTER_SNAPSHOTS)
        .delete()
        .eq('league_id', leagueId)
        .eq('user_id', userId)
        .eq('week_number', weekNumber);

    if (error) {
        return failure(error.message);
    }
    return success(undefined);
}