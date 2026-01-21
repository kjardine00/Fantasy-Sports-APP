import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Player } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";

export async function findAll(): Promise<Result<Player[]>> {
  const supabase = await createClient();

  const { data, error } = await supabase.from(TABLES.PLAYERS).select("*");

  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function find(playerId: string): Promise<Result<Player>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select("*")
    .eq("id", playerId)
    .single();
  if (error) {
    return failure(error.message);
  }
  return success(data);
}

export async function findByIds(playerIds: string[]): Promise<Result<Player[]>> {
  if (playerIds.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select("*")
    .in("id", playerIds);
  
  if (error) {
    return failure(error.message);
  }
  return success(data || []);
}

/**
 * Find players by IDs with their team data joined in a single query
 * This eliminates the need for a separate teams query and JS join
 */
export async function findByIdsWithTeams(playerIds: string[]): Promise<Result<Array<Player & { real_teams: any }>>> {
  if (playerIds.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select(`
      *,
      real_teams!players_team_id_fkey (
        id,
        name,
        logo,
        jersey,
        manager
      )
    `)
    .in("id", playerIds);
  
  if (error) {
    return failure(error.message);
  }
  return success(data || []);
}
