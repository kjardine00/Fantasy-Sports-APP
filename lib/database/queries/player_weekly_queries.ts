import { createClient, createServiceRoleClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { PlayerWeekly, PlayerWeeklyInsert } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";

export async function upsert(playerWeekly: PlayerWeeklyInsert): Promise<Result<any>> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .upsert(playerWeekly, {
      onConflict: "player_id,week_number",
    })
    .select()
    .single();

  if (error) {
    return failure(error.message);
  }
  
  if (!data) {
    return failure("No data returned from upsert");
  }
  
  return success(data);
}

export async function upsertMany(playerWeeklies: PlayerWeeklyInsert[]): Promise<Result<any[]>> {
  if (playerWeeklies.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .upsert(playerWeeklies, {
      onConflict: "player_id,week_number",
      ignoreDuplicates: false,
    })
    .select();

  if (error) {
    return failure(error.message);
  }
  
  return success(data || []);
}

/**
 * Service role version - bypasses RLS for ingestion operations
 * Use this for cron jobs and automated data ingestion
 */
export async function upsertManyWithServiceRole(playerWeeklies: PlayerWeeklyInsert[]): Promise<Result<any[]>> {
  if (playerWeeklies.length === 0) {
    return success([]);
  }
  
  const supabase = createServiceRoleClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .upsert(playerWeeklies, {
      onConflict: "player_id,week_number",
      ignoreDuplicates: false,
    })
    .select();

  if (error) {
    return failure(error.message);
  }

  return success(data || []);
}

/**
 * Insert many player_weekly rows (no conflict target). Use when unique constraint
 * on (player_id, week_number) is dropped. Service role for ingestion.
 */
export async function insertManyWithServiceRole(
  playerWeeklies: PlayerWeeklyInsert[]
): Promise<Result<any[]>> {
  if (playerWeeklies.length === 0) {
    return success([]);
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .insert(playerWeeklies)
    .select();

  if (error) {
    return failure(error.message);
  }

  return success(data || []);
}

/**
 * Get the latest created_at from player_weekly (for match ingest cutoff).
 * Service role - used by cron to only process matches scheduled after this date.
 */
export async function getLatestCreatedAtWithServiceRole(): Promise<
  Result<string | null>
> {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .select("created_at")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return failure(error.message);
  }
  return success(data?.created_at ?? null);
}

/**
 * Check if a player_weekly record exists for a specific player and week
 * Service role version - bypasses RLS
 */
export async function existsWithServiceRole(playerId: string, weekNumber: number): Promise<Result<boolean>> {
  const supabase = createServiceRoleClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .select("id")
    .eq("player_id", playerId)
    .eq("week_number", weekNumber)
    .limit(1)
    .maybeSingle();

  if (error) {
    return failure(error.message);
  }

  return success(!!data);
}

/**
 * Get player_weekly rows for the given player IDs and week number.
 * Used by roster/set-lineup to show weekly stats for the selected week.
 * Returns array; client can key by player_id when building props.
 */
export async function getByPlayerIdsAndWeek(
  playerIds: string[],
  weekNumber: number
): Promise<Result<PlayerWeekly[]>> {
  if (playerIds.length === 0) {
    return success([]);
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from(TABLES.PLAYER_WEEKLY)
    .select("*")
    .in("player_id", playerIds)
    .eq("week_number", weekNumber);

  if (error) {
    return failure(error.message);
  }

  return success((data ?? []) as PlayerWeekly[]);
}
