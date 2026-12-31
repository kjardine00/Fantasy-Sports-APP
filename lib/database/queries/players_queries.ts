import { TABLES } from "@/lib/database/tables";
import { Player, PlayerInsert, RealTeam } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";
import { findRow, findRows, tableRows, upsertRow } from "@/lib/local-db/query";

export async function findAll(): Promise<Result<Player[]>> {
  return success(tableRows<Player>(TABLES.PLAYERS));
}

export async function find(playerId: string): Promise<Result<Player>> {
  const data = findRow<Player>(TABLES.PLAYERS, (row) => row.id === playerId);
  if (!data) return failure("Player not found");
  return success(data);
}

export async function findByIds(playerIds: string[]): Promise<Result<Player[]>> {
  if (playerIds.length === 0) return success([]);
  const idSet = new Set(playerIds);
  return success(findRows<Player>(TABLES.PLAYERS, (row) => idSet.has(row.id)));
}

export async function findByCharacterIds(characterIds: number[]): Promise<Result<Player[]>> {
  if (characterIds.length === 0) return success([]);
  const idSet = new Set(characterIds);
  return success(
    findRows<Player>(
      TABLES.PLAYERS,
      (row) => row.character_id != null && idSet.has(row.character_id)
    )
  );
}

export async function findByIdsWithTeams(
  playerIds: string[]
): Promise<Result<Array<Player & { real_teams: any }>>> {
  if (playerIds.length === 0) return success([]);
  const players = (await findByIds(playerIds)).data ?? [];
  const teams = tableRows<RealTeam>(TABLES.REAL_TEAMS);
  const teamById = new Map(teams.map((team) => [team.id, team]));
  return success(
    players.map((player) => {
      const team = player.team_id ? teamById.get(player.team_id) : null;
      return {
        ...player,
        real_teams: team
          ? { id: team.id, name: team.name, manager: team.manager }
          : null,
      };
    })
  );
}

export async function upsert(player: PlayerInsert): Promise<Result<Player>> {
  const data = upsertRow<Player>(
    TABLES.PLAYERS,
    player as Player,
    (row) => !!player.id && row.id === player.id
  );
  return success(data);
}

export async function upsertMany(players: PlayerInsert[]): Promise<Result<Player[]>> {
  const results: Player[] = [];
  for (const player of players) {
    const result = await upsert(player);
    if (result.data) results.push(result.data);
  }
  return success(results);
}

export async function upsertManyWithServiceRole(players: PlayerInsert[]): Promise<Result<Player[]>> {
  return upsertMany(players);
}

export async function findByIdsWithServiceRole(playerIds: string[]): Promise<Result<Player[]>> {
  return findByIds(playerIds);
}

export async function findByCharacterIdsWithServiceRole(
  characterIds: number[]
): Promise<Result<Player[]>> {
  return findByCharacterIds(characterIds);
}

export type NameAndTeam = { name: string; team: string };

export async function findByNamesAndTeamsWithServiceRole(
  pairs: NameAndTeam[]
): Promise<Result<Player[]>> {
  if (pairs.length === 0) return success([]);
  const set = new Set(pairs.map((p) => `${p.name}|${p.team}`));
  const matched = tableRows<Player>(TABLES.PLAYERS).filter((row) =>
    set.has(`${row.name}|${row.team ?? ""}`)
  );
  return success(matched);
}
