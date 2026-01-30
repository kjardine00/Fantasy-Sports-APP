import { createClient, createServiceRoleClient } from '@/lib/database/server'
import { TABLES } from '@/lib/database/tables'
import { Roster, Player } from '@/lib/types'
import { Result, failure, success } from '@/lib/types'

export async function findByTeam(user_id: string, league_id: string): Promise<Result<Roster[]>> {
    const supabase = await createClient()
    const { data, error } = await supabase
        .from(TABLES.ROSTERS)
        .select('*')
        .eq('user_id', user_id)
        .eq('league_id', league_id)
        

    if (error) {
        return failure(error.message);
    }
    return success(data ?? []);
}

export async function findTeamByLeagueIdAndUserId(leagueId: string, userId: string) : Promise<Result<Roster[]>> {
    const supabase = await createClient();
    const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .select('*')
    .eq('league_id', leagueId)
    .eq('user_id', userId)

    if (error) {
        return failure(error.message);
    }
    
    return success(data ?? []);
}

/**
 * Find roster by league and user using service role (bypasses RLS).
 * Used by accept-trade to read both proposer and recipient rosters.
 */
export async function findTeamByLeagueIdAndUserIdServiceRole(
  leagueId: string,
  userId: string
): Promise<Result<Roster[]>> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .select('*')
    .eq('league_id', leagueId)
    .eq('user_id', userId);

  if (error) {
    return failure(error.message);
  }
  return success(data ?? []);
}

/**
 * Insert a single roster row using service role (bypasses RLS).
 * Used by accept-trade when recipient has the player in roster_snapshots but missing from rosters (sync fix).
 */
export async function insertRosterRowServiceRole(params: {
  leagueId: string;
  userId: string;
  playerId: string;
  slotRole?: string;
  slotNumber?: number | null;
}): Promise<Result<Roster>> {
  const supabase = createServiceRoleClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .insert({
      league_id: params.leagueId,
      user_id: params.userId,
      player_id: params.playerId,
      slot_role: params.slotRole ?? "Bench",
      slot_number: params.slotNumber ?? null,
      created_at: now,
      updated_at: now,
    })
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function updateRosterEntries(
  updates: Array<{ id: string; player_id: string | null; slot_role: string; slot_number: number | null }>
): Promise<Result<Roster[]>> {
  const supabase = await createClient();
  
  const updatePromises = updates.map(update =>
    supabase
      .from(TABLES.ROSTERS)
      .update({
        slot_role: update.slot_role,
        slot_number: update.slot_number,
        updated_at: new Date().toISOString(),
      })
      .eq('id', update.id)
      .select()
      .single()
  );

  const results = await Promise.all(updatePromises);
  const errors = results.filter(r => r.error);
  if (errors.length > 0) {
    return failure(errors[0].error?.message || "Failed to update roster entries");
  }
  
  const updatedRosters = results.map(r => r.data).filter(Boolean) as Roster[];
  return success(updatedRosters);
}

/**
 * Update a single roster row's player_id (e.g. for trade swap).
 */
export async function updateRosterPlayerId(
  id: string,
  player_id: string | null
): Promise<Result<Roster>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .update({
      player_id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

/**
 * Update a single roster row's player_id using service role (bypasses RLS).
 * Used by accept-trade to update both proposer and recipient roster rows.
 */
export async function updateRosterPlayerIdServiceRole(
  id: string,
  player_id: string | null
): Promise<Result<Roster>> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.ROSTERS)
    .update({
      player_id,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  return success(data);
}