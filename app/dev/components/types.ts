/**
 * Dev data import types. Single source of truth for the external API shapes
 * and dev UI (dropdowns, tables). Used by the dev page, ingest API, and CSV parsing.
 *
 * Phase 1.2: External API types
 * - List: GET .../api/data/matches → ApiMatchListEntry[]
 * - Detail: GET .../api/data/matches/{matchId} → ApiMatchDetailResponse
 */

import type { Match } from "@/app/api/matches/requests/matches";
import type { MatchWithGames } from "@/app/api/matches/requests/matches-matchId";

// --- List: GET .../api/data/matches ---
/** One item from the matches list API (matchId, scheduledDate, team1Id, team2Id, etc.). */
export type ApiMatchListEntry = Match;

/** Response of GET .../api/data/matches is an array of list entries. */
export type ApiMatchListResponse = ApiMatchListEntry[];

// --- Detail: GET .../api/data/matches/{matchId} ---
/** Match detail with games (game1, game2, game3 as CSV strings). */
export type ApiMatchDetailResponse = MatchWithGames;

/** Keys for the three games in a match detail (game1, game2, game3). */
export type ApiMatchGameKey = "game1" | "game2" | "game3";

/** Phase 4.2: Parsed games keyed by game1 / game2 / game3; each value is an array of row objects. */
export type CurrentParsedGames = Record<
  string,
  Record<string, string | number>[]
>;

// --- Dev UI: players for dropdowns ---
/** Player row for dev dropdowns: id, name, team, optional nickname, character_id. */
export interface DevPlayer {
  id: string;
  name: string;
  team: string | null;
  team_id?: string | null;
  nickname?: string | null;
  character_id?: number | null;
}
