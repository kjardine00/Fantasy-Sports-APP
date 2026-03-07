/**
 * Column definitions for Set Lineup tables (Batting, Pitching, Bench).
 * Keys match player_weekly table field names; labels are used for table headers.
 * Used by Phase 4 (headers) and Phase 5 (row content).
 */

import type { PlayerWeekly } from "@/lib/types";

/** Keys on PlayerWeekly that are stat values (number | null) used in lineup tables */
export type PlayerWeeklyStatKey = {
  [K in keyof PlayerWeekly]: PlayerWeekly[K] extends number | null ? K : never;
}[keyof PlayerWeekly];

export interface LineupStatColumn {
  /** Field name on player_weekly row (should be a PlayerWeeklyStatKey) */
  key: string;
  /** Header label (abbreviation from Abbreviations.md) */
  label: string;
  /** Full name for daisyUI tooltip on header hover */
  tooltip?: string;
}

/** Batting raw stats only (per Abbreviations.md + scoring-rules); used to build batting zone and bench. */
const BATTING_RAW_STAT_COLUMNS: LineupStatColumn[] = [
  { key: "singles", label: "1B", tooltip: "Singles" },
  { key: "doubles", label: "2B", tooltip: "Doubles" },
  { key: "triples", label: "3B", tooltip: "Triples" },
  { key: "homeruns", label: "HR", tooltip: "Homeruns" },
  { key: "runsbattedin", label: "RBI", tooltip: "Runs Batted In" },
  { key: "runs", label: "R", tooltip: "Runs" },
  { key: "steals", label: "SB", tooltip: "Bases Stolen" },
  { key: "walks", label: "BB", tooltip: "Walks (4 Balls)" },
  { key: "strikeouts", label: "SO", tooltip: "Strikeouts" },
  { key: "successfulbunts", label: "BT", tooltip: "Successful Bunts" },
  { key: "sacrificeflys", label: "SF", tooltip: "Sac Flys" },
  { key: "walkshit", label: "HBP", tooltip: "Walks (Hit by Pitch)" },
  { key: "gidp", label: "GIDP", tooltip: "GIDP" },
];

/** Pitching raw stats only (per Abbreviations.md); used to build pitching zone and bench. */
const PITCHING_RAW_STAT_COLUMNS: LineupStatColumn[] = [
  { key: "outspitched", label: "OP", tooltip: "Outs Pitched" },
  { key: "strikeoutspitching", label: "K", tooltip: "Strikeouts Pitched" },
  { key: "wins", label: "W", tooltip: "Wins" },
  { key: "earnedruns", label: "ER", tooltip: "Earned Runs" },
  { key: "walksallowed", label: "BW", tooltip: "Batters Walked" },
  { key: "hitsallowed", label: "H", tooltip: "Hits Allowed" },
];

/** Fielder raw stats (scoring-rules.ts: Big Plays, Bobbles, Wall Jumps); keys match player_weekly. */
export const FIELDER_RAW_STAT_COLUMNS: LineupStatColumn[] = [
  { key: "bigplays", label: "BP", tooltip: "Big Plays" },
  { key: "bobbles", label: "Bob", tooltip: "Bobbles" },
  { key: "walljumps", label: "WJ", tooltip: "Wall Jumps" },
];

/**
 * Matches Played: number of player_weekly rows aggregated for this player/week (display-only, not in DB).
 */
const MATCHES_PLAYED_COLUMN: LineupStatColumn = {
  key: "matches_played",
  label: "MP",
  tooltip: "Matches Played",
};

/**
 * Batting zone: stats + fielder raw + B-Pts, F-Pts, Total, MP.
 */
export const BATTING_STAT_COLUMNS: LineupStatColumn[] = [
  ...BATTING_RAW_STAT_COLUMNS,
  ...FIELDER_RAW_STAT_COLUMNS,
  { key: "hitter_score", label: "B-Pts", tooltip: "Batting Points" },
  { key: "fielder_points", label: "F-Pts", tooltip: "Fielding Points" },
  { key: "total_points", label: "Total", tooltip: "Total Points" },
  MATCHES_PLAYED_COLUMN,
];

/**
 * Pitching zone: stats + fielder raw + P-Pts, F-Pts, Total, MP.
 */
export const PITCHING_STAT_COLUMNS: LineupStatColumn[] = [
  ...PITCHING_RAW_STAT_COLUMNS,
  ...FIELDER_RAW_STAT_COLUMNS,
  { key: "pitching_score", label: "P-Pts", tooltip: "Pitching Points" },
  { key: "fielder_points", label: "F-Pts", tooltip: "Fielding Points" },
  { key: "total_points", label: "Total", tooltip: "Total Points" },
  MATCHES_PLAYED_COLUMN,
];

/**
 * Bench: pts totals only (B-Pts, P-Pts, F-Pts, Total, MP). Used for compact views.
 */
export const BENCH_STAT_COLUMNS: LineupStatColumn[] = [
  { key: "hitter_score", label: "B-Pts", tooltip: "Batting Points" },
  { key: "pitching_score", label: "P-Pts", tooltip: "Pitching Points" },
  { key: "fielder_points", label: "F-Pts", tooltip: "Fielding Points" },
  { key: "total_points", label: "Total", tooltip: "Total Points" },
  MATCHES_PLAYED_COLUMN,
];

/**
 * Bench table: batting stats + pitching stats + B-Pts, P-Pts, F-Pts, Total, MP.
 */
export const BENCH_TABLE_STAT_COLUMNS: LineupStatColumn[] = [
  ...BATTING_RAW_STAT_COLUMNS,
  ...PITCHING_RAW_STAT_COLUMNS,
  { key: "hitter_score", label: "B-Pts", tooltip: "Batting Points" },
  { key: "pitching_score", label: "P-Pts", tooltip: "Pitching Points" },
  { key: "fielder_points", label: "F-Pts", tooltip: "Fielding Points" },
  { key: "total_points", label: "Total", tooltip: "Total Points" },
  MATCHES_PLAYED_COLUMN,
];

/** Bench table without Total column (used in BenchZone). */
export const BENCH_TABLE_STAT_COLUMNS_NO_TOTAL: LineupStatColumn[] =
  BENCH_TABLE_STAT_COLUMNS.filter((c) => c.key !== "total_points");
