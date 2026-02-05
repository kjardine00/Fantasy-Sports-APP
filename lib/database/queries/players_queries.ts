import { createClient, createServiceRoleClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Player, PlayerInsert } from "@/lib/types";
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

export async function findByCharacterIds(characterIds: number[]): Promise<Result<Player[]>> {
  if (characterIds.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select("*")
    .in("character_id", characterIds);
  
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
  // Select only real_teams columns that exist in the DB (no logo/jersey - use real-team-assets by name)
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select(`
      *,
      real_teams!players_team_id_fkey (
        id,
        name,
        manager
      )
    `)
    .in("id", playerIds);
  
  if (error) {
    return failure(error.message);
  }
  return success(data || []);
}

export async function upsert(player: PlayerInsert): Promise<Result<Player>> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .upsert(player, {
      onConflict: "id",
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

export async function upsertMany(players: PlayerInsert[]): Promise<Result<Player[]>> {
  if (players.length === 0) {
    return success([]);
  }
  
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .upsert(players, {
      onConflict: "id",
    })
    .select();

  if (error) {
    return failure(error.message);
  }
  
  return success(data || []);
}

export async function upsertManyWithServiceRole(players: PlayerInsert[]): Promise<Result<Player[]>> {
  if (players.length === 0) {
    return success([]);
  }
  
  const supabase = createServiceRoleClient();
  
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .upsert(players, {
      onConflict: "id",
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
export async function findByIdsWithServiceRole(playerIds: string[]): Promise<Result<Player[]>> {
  if (playerIds.length === 0) {
    return success([]);
  }
  
  const supabase = createServiceRoleClient();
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
 * Service role version - bypasses RLS for ingestion operations
 * Use this for cron jobs and automated data ingestion
 */
export async function findByCharacterIdsWithServiceRole(characterIds: number[]): Promise<Result<Player[]>> {
  if (characterIds.length === 0) {
    return success([]);
  }
  
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select("*")
    .in("character_id", characterIds);
  
  if (error) {
    return failure(error.message);
  }
  return success(data || []);
}

export type NameAndTeam = { name: string; team: string };

/**
 * Find players by (name, team) pairs. Used for match-game ingestion where API provides
 * Character Name + Team. Service role for cron/ingestion.
 */
export async function findByNamesAndTeamsWithServiceRole(
  pairs: NameAndTeam[]
): Promise<Result<Player[]>> {
  if (pairs.length === 0) {
    return success([]);
  }

  const teams = [...new Set(pairs.map((p) => p.team))];
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from(TABLES.PLAYERS)
    .select("*")
    .in("team", teams);

  if (error) {
    return failure(error.message);
  }

  const set = new Set(pairs.map((p) => `${p.name}|${p.team}`));
  const matched = (data || []).filter(
    (row) => set.has(`${row.name}|${row.team ?? ""}`)
  );
  return success(matched);
}
