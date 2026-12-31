import { TABLES } from "@/lib/database/tables";
import { PlayerWeekly, PlayerWeeklyInsert } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";
import { findRows, tableRows, upsertRow } from "@/lib/local-db/query";

export async function upsert(playerWeekly: PlayerWeeklyInsert): Promise<Result<any>> {
  const data = upsertRow<PlayerWeekly>(
    TABLES.PLAYER_WEEKLY,
    playerWeekly as PlayerWeekly,
    (row) =>
      row.player_id === playerWeekly.player_id &&
      row.week_number === playerWeekly.week_number
  );
  return success(data);
}

export async function upsertMany(playerWeeklies: PlayerWeeklyInsert[]): Promise<Result<any[]>> {
  const results: PlayerWeekly[] = [];
  for (const row of playerWeeklies) {
    const result = await upsert(row);
    if (result.data) results.push(result.data);
  }
  return success(results);
}

export async function upsertManyWithServiceRole(
  playerWeeklies: PlayerWeeklyInsert[]
): Promise<Result<any[]>> {
  return upsertMany(playerWeeklies);
}

export async function insertManyWithServiceRole(
  playerWeeklies: PlayerWeeklyInsert[]
): Promise<Result<any[]>> {
  return upsertMany(playerWeeklies);
}

export async function getLatestCreatedAtWithServiceRole(): Promise<Result<string | null>> {
  const rows = [...tableRows<PlayerWeekly>(TABLES.PLAYER_WEEKLY)].sort((a, b) => {
    const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bTime - aTime;
  });
  return success(rows[0]?.created_at ?? null);
}

export async function existsWithServiceRole(
  playerId: string,
  weekNumber: number
): Promise<Result<boolean>> {
  const rows = findRows<PlayerWeekly>(
    TABLES.PLAYER_WEEKLY,
    (row) => row.player_id === playerId && row.week_number === weekNumber
  );
  return success(rows.length > 0);
}

const PLAYER_WEEKLY_NUMERIC_KEYS: (keyof PlayerWeekly)[] = [
  "battershit", "bigplays", "bobbles", "doubles", "earnedruns", "fielder_points",
  "gidp", "hitsallowed", "homeruns", "outspitched", "pitching_score", "runs",
  "runsbattedin", "sacrificeflys", "singles", "steals", "strikeouts",
  "strikeoutspitching", "successfulbunts", "total_points", "triples", "walks",
  "walksallowed", "walkshit", "walljumps", "wins", "hitter_score",
];

function aggregatePlayerWeeklyRows(rows: PlayerWeekly[]): PlayerWeekly[] {
  if (rows.length === 0) return [];
  const byKey = new Map<string, PlayerWeekly[]>();
  for (const row of rows) {
    const key = `${row.player_id}:${row.week_number}`;
    const list = byKey.get(key) ?? [];
    list.push(row);
    byKey.set(key, list);
  }
  const result: PlayerWeekly[] = [];
  for (const group of byKey.values()) {
    const first = group[0];
    const aggregated: PlayerWeekly = {
      ...first,
      id: first.id,
      player_id: first.player_id,
      week_number: first.week_number,
      created_at: first.created_at,
      updated_at: group.reduce((latest, r) => {
        const a = latest ? new Date(latest).getTime() : 0;
        const b = r.updated_at ? new Date(r.updated_at).getTime() : 0;
        return b > a ? r.updated_at : latest;
      }, first.updated_at),
    };
    for (const key of PLAYER_WEEKLY_NUMERIC_KEYS) {
      let sum = 0;
      for (const row of group) {
        const v = (row as Record<string, unknown>)[key];
        if (typeof v === "number" && !Number.isNaN(v)) sum += v;
      }
      (aggregated as Record<string, unknown>)[key] = sum;
    }
    (aggregated as Record<string, unknown>).matches_played = group.length;
    result.push(aggregated);
  }
  return result;
}

export async function getByPlayerIdsAndWeek(
  playerIds: string[],
  weekNumber: number
): Promise<Result<PlayerWeekly[]>> {
  if (playerIds.length === 0) return success([]);
  const idSet = new Set(playerIds);
  const rows = findRows<PlayerWeekly>(
    TABLES.PLAYER_WEEKLY,
    (row) => idSet.has(row.player_id) && row.week_number === weekNumber
  );
  return success(aggregatePlayerWeeklyRows(rows));
}
