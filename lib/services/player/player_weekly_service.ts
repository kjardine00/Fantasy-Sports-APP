import { findByNamesAndTeamsWithServiceRole } from "@/lib/database/queries/players_queries";
import {
  insertManyWithServiceRole,
} from "@/lib/database/queries/player_weekly_queries";
import { PlayerWeeklyInsert } from "@/lib/types";
import { Result, failure, success } from "@/lib/types";

/**
 * One row from parsed-match-games (e.g. game1[i]). Keys match API/CSV headers.
 */
export type ParsedMatchGameRow = {
  "Character Name": string;
  Team: string;
  "Roster Loc"?: number;
  "Batting Hand"?: string;
  "Fielding Hand"?: string;
  "At Bats"?: number;
  Hits?: number;
  "Star Hits"?: number;
  Singles?: number;
  Doubles?: number;
  Triples?: number;
  Homeruns?: number;
  "Walks (4 Balls)"?: number;
  "Walks (Hit)"?: number;
  RBI?: number;
  Runs?: number;
  "Successful Bunts"?: number;
  "Sac Flys"?: number;
  Strikeouts?: number;
  GIDP?: number;
  "Bases Stolen"?: number;
  "Big Plays"?: number;
  Bobbles?: number;
  "Wall Jumps"?: number;
  "Batters Faced"?: number;
  "Pitches Thrown"?: number;
  "Runs Allowed"?: number;
  "Earned Runs"?: number;
  "Batters Walked"?: number;
  "Batters Hit"?: number;
  "Hits Allowed"?: number;
  "HRs Allowed"?: number;
  "Star Pitches Thrown"?: number;
  "Outs Pitched"?: number;
  "Strikeouts Pitched"?: number;
  Win?: number;
};

/**
 * Parsed match games: object with game1, game2, ... each an array of ParsedMatchGameRow.
 */
export type ParsedMatchGames = {
  [gameKey: string]: ParsedMatchGameRow[];
};

const NUMERIC_KEYS: (keyof ParsedMatchGameRow)[] = [
  "Singles",
  "Doubles",
  "Triples",
  "Homeruns",
  "Walks (4 Balls)",
  "Walks (Hit)",
  "RBI",
  "Runs",
  "Successful Bunts",
  "Sac Flys",
  "Strikeouts",
  "GIDP",
  "Bases Stolen",
  "Big Plays",
  "Bobbles",
  "Wall Jumps",
  "Earned Runs",
  "Batters Walked",
  "Batters Hit",
  "Hits Allowed",
  "Outs Pitched",
  "Strikeouts Pitched",
  "Win",
];

function getNum(row: ParsedMatchGameRow, key: keyof ParsedMatchGameRow): number {
  const v = row[key];
  return typeof v === "number" && !Number.isNaN(v) ? v : 0;
}

type AggregatedKey = string;

function aggregateStatsByPlayer(
  parsed: ParsedMatchGames
): Map<
  AggregatedKey,
  { name: string; team: string; agg: Record<string, number> }
> {
  const map = new Map<
    AggregatedKey,
    { name: string; team: string; agg: Record<string, number> }
  >();

  for (const gameKey of Object.keys(parsed)) {
    const rows = parsed[gameKey];
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      const name = row["Character Name"] ?? "";
      const team = row.Team ?? "";
      const key: AggregatedKey = `${name}|${team}`;
      if (!map.has(key)) {
        const agg: Record<string, number> = {};
        for (const k of NUMERIC_KEYS) {
          agg[k] = 0;
        }
        map.set(key, { name, team, agg });
      }
      const entry = map.get(key)!;
      for (const k of NUMERIC_KEYS) {
        entry.agg[k] += getNum(row, k);
      }
    }
  }

  return map;
}

function aggregatedToPlayerWeeklyInsert(
  name: string,
  team: string,
  agg: Record<string, number>,
  playerId: string,
  weekNumber: number
): PlayerWeeklyInsert {
  return {
    player_id: playerId,
    week_number: weekNumber,
    singles: agg["Singles"] ?? null,
    doubles: agg["Doubles"] ?? null,
    triples: agg["Triples"] ?? null,
    homeruns: agg["Homeruns"] ?? null,
    walks: agg["Walks (4 Balls)"] ?? null,
    walkshit: agg["Walks (Hit)"] ?? null,
    runsbattedin: agg["RBI"] ?? null,
    runs: agg["Runs"] ?? null,
    successfulbunts: agg["Successful Bunts"] ?? null,
    sacrificeflys: agg["Sac Flys"] ?? null,
    strikeouts: agg["Strikeouts"] ?? null,
    gidp: agg["GIDP"] ?? null,
    steals: agg["Bases Stolen"] ?? null,
    bigplays: agg["Big Plays"] ?? null,
    bobbles: agg["Bobbles"] ?? null,
    walljumps: agg["Wall Jumps"] ?? null,
    earnedruns: agg["Earned Runs"] ?? null,
    walksallowed: agg["Batters Walked"] ?? null,
    battershit: agg["Batters Hit"] ?? null,
    hitsallowed: agg["Hits Allowed"] ?? null,
    outspitched: agg["Outs Pitched"] ?? null,
    strikeoutspitching: agg["Strikeouts Pitched"] ?? null,
    wins: agg["Win"] ?? null,
  };
}

export type IngestFromParsedMatchGamesResult = {
  inserted: number;
  missingPlayers: { name: string; team: string }[];
};

/**
 * Ingest parsed match games into player_weekly for a given week.
 * Aggregates stats across all games (game1, game2, ...), looks up player_id by
 * (Character Name, Team) from the players table, then inserts one row per player per week.
 *
 * Requires: players table has rows with name + team matching API (Character Name, Team).
 */
export async function ingestFromParsedMatchGames(
  parsed: ParsedMatchGames,
  weekNumber: number
): Promise<Result<IngestFromParsedMatchGamesResult>> {
  const aggregated = aggregateStatsByPlayer(parsed);
  if (aggregated.size === 0) {
    return success({ inserted: 0, missingPlayers: [] });
  }

  const pairs = Array.from(aggregated.values()).map((v) => ({
    name: v.name,
    team: v.team,
  }));

  const playersResult = await findByNamesAndTeamsWithServiceRole(pairs);
  if (playersResult.error) {
    return failure(playersResult.error);
  }

  const players = playersResult.data ?? [];
  const byNameAndTeam = new Map(
    players.map((p) => [`${p.name}|${p.team ?? ""}`, p])
  );

  const toInsert: PlayerWeeklyInsert[] = [];
  const missingPlayers: { name: string; team: string }[] = [];

  for (const [key, { name, team, agg }] of aggregated) {
    const player = byNameAndTeam.get(key);
    if (!player) {
      missingPlayers.push({ name, team });
      continue;
    }
    toInsert.push(
      aggregatedToPlayerWeeklyInsert(name, team, agg, player.id, weekNumber)
    );
  }

  if (toInsert.length === 0 && missingPlayers.length > 0) {
    return failure(
      `No players found for (name, team). Missing: ${missingPlayers
        .map((p) => `(${p.name}, ${p.team})`)
        .join(", ")}`
    );
  }

  if (toInsert.length === 0) {
    return success({ inserted: 0, missingPlayers: [] });
  }

  const insertResult = await insertManyWithServiceRole(toInsert);
  if (insertResult.error) {
    return failure(insertResult.error);
  }

  const inserted = (insertResult.data ?? []).length;
  return success({
    inserted,
    missingPlayers,
  });
}
