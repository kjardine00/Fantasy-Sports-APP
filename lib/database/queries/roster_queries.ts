import { TABLES } from "@/lib/database/tables";
import { Roster } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";
import { findRow, findRows, insertRow, updateRows } from "@/lib/local-db/query";
import { nowIso } from "@/lib/local-db/ids";

export async function findByTeam(user_id: string, league_id: string): Promise<Result<Roster[]>> {
  return success(
    findRows<Roster>(
      TABLES.ROSTERS,
      (row) => row.user_id === user_id && row.league_id === league_id
    )
  );
}

export async function findTeamByLeagueIdAndUserId(
  leagueId: string,
  userId: string
): Promise<Result<Roster[]>> {
  return findByTeam(userId, leagueId);
}

export async function findTeamByLeagueIdAndUserIdServiceRole(
  leagueId: string,
  userId: string
): Promise<Result<Roster[]>> {
  return findByTeam(userId, leagueId);
}

export async function insertRosterRowServiceRole(params: {
  leagueId: string;
  userId: string;
  playerId: string;
  slotRole?: string;
  slotNumber?: number | null;
}): Promise<Result<Roster>> {
  const data = insertRow<Roster>(TABLES.ROSTERS, {
    league_id: params.leagueId,
    user_id: params.userId,
    player_id: params.playerId,
    slot_role: params.slotRole ?? "Bench",
    slot_number: params.slotNumber ?? null,
    locked: false,
    locked_at: null,
    locked_for_week: null,
    pick_number: null,
    round: null,
    updated_at: nowIso(),
  } as Roster);
  return success(data);
}

export async function updateRosterEntries(
  updates: Array<{
    id: string;
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }>
): Promise<Result<Roster[]>> {
  const updated: Roster[] = [];
  for (const entry of updates) {
    const [row] = updateRows<Roster>(TABLES.ROSTERS, (item) => item.id === entry.id, {
      player_id: entry.player_id,
      slot_role: entry.slot_role,
      slot_number: entry.slot_number,
      updated_at: nowIso(),
    });
    if (!row) return failure("Failed to update roster entries");
    updated.push(row);
  }
  return success(updated);
}

export async function updateRosterPlayerId(
  id: string,
  player_id: string | null
): Promise<Result<Roster>> {
  const [data] = updateRows<Roster>(TABLES.ROSTERS, (row) => row.id === id, {
    player_id,
    updated_at: nowIso(),
  });
  if (!data) return failure("Roster row not found");
  return success(data);
}

export async function updateRosterPlayerIdServiceRole(
  id: string,
  player_id: string | null
): Promise<Result<Roster>> {
  return updateRosterPlayerId(id, player_id);
}
