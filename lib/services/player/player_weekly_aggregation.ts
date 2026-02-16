/**
 * Pure aggregation logic for player_weekly from parsed games + rowToPlayerMap.
 * No database or server imports — safe to use in client components (e.g. dev submit preview).
 */

import type { PlayerWeeklyInsert } from "@/lib/types";

/** CSV column names that map to player_weekly stat columns (for aggregation). */
export const CSV_NUMERIC_KEYS = [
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
] as const;

function getNumFromRow(row: Record<string, string | number>, key: string): number {
  const v = row[key];
  return typeof v === "number" && !Number.isNaN(v) ? v : 0;
}

/** Build one PlayerWeeklyInsert from aggregated CSV stat keys. */
export function aggToPlayerWeeklyInsert(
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

/**
 * Build player_weekly rows from dev UI state (rowToPlayerMap + currentParsedGames).
 * Aggregates only rows with the same (Character Name, Team) across game1/game2/game3 —
 * so e.g. "Daisy-1" and "Daisy-2" are kept separate; only the three game rows for
 * "Daisy-1" + team are summed together. Safe for client (no DB).
 */
export function buildPlayerWeeklyFromRowToPlayerMap(
  currentParsedGames: Record<string, Record<string, string | number>[]>,
  rowToPlayerMap: Record<string, string>,
  selectedMatchId: string,
  weekNumber: number
): PlayerWeeklyInsert[] {
  const prefix = `${selectedMatchId}|`;
  /** Key: "Character Name|Team", value: { playerId, agg } — one insert per unique character+team. */
  const aggByCharacterTeam = new Map<
    string,
    { playerId: string; agg: Record<string, number> }
  >();

  for (const key of Object.keys(rowToPlayerMap)) {
    if (!key.startsWith(prefix)) continue;
    const parts = key.split("|");
    if (parts.length < 3) continue;
    const [, gameKey, rowIndexStr] = parts;
    const rowIndex = parseInt(rowIndexStr, 10);
    if (Number.isNaN(rowIndex)) continue;
    const rows = currentParsedGames[gameKey];
    if (!rows || !rows[rowIndex]) continue;
    const playerId = rowToPlayerMap[key];
    if (!playerId) continue;

    const row = rows[rowIndex];
    const characterName = String(row["Character Name"] ?? "").trim();
    const teamName = String(row["Team"] ?? "").trim();
    const groupKey = `${characterName}|${teamName}`;

    if (!aggByCharacterTeam.has(groupKey)) {
      const agg: Record<string, number> = {};
      for (const k of CSV_NUMERIC_KEYS) {
        agg[k] = 0;
      }
      aggByCharacterTeam.set(groupKey, { playerId, agg });
    }
    const entry = aggByCharacterTeam.get(groupKey)!;
    for (const k of CSV_NUMERIC_KEYS) {
      entry.agg[k] += getNumFromRow(row, k);
    }
  }

  return Array.from(aggByCharacterTeam.values()).map(({ playerId, agg }) =>
    aggToPlayerWeeklyInsert(agg, playerId, weekNumber)
  );
}
