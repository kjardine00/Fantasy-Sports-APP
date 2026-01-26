import { createClient, createServiceRoleClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { PlayerWeeklyInsert } from "@/lib/types";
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
