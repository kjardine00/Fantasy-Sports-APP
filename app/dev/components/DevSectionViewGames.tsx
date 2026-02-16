"use client";

import { useMemo } from "react";
import type {
  ApiMatchDetailResponse,
  ApiMatchGameKey,
  CurrentParsedGames,
  DevPlayer,
} from "./types";
import type { RealTeam } from "@/lib/types";
import { buildPlayerWeeklyFromRowToPlayerMap } from "@/lib/services/player/player_weekly_aggregation";

interface DevSectionViewGamesProps {
  selectedMatchId: string | null;
  setSelectedMatchId: (id: string | null) => void;
  selectedMatchDetail: ApiMatchDetailResponse | null;
  realTeams: RealTeam[];
  loadingMatchDetail: boolean;
  matchDetailError: string | null;
  currentParsedGames: CurrentParsedGames;
  rowToPlayerMap: Record<string, string>;
  handleRowPlayerChange: (rowKey: string, playerId: string) => void;
  canSubmitGames: boolean;
  selectedWeek: number;
  setSelectedWeek: (week: number) => void;
  loadingSubmit: boolean;
  submitError: string | null;
  submitApiMatch: () => Promise<void>;
  submitModalOpen: boolean;
  setSubmitModalOpen: (open: boolean) => void;
  setSubmitError: (error: string | null) => void;
  players: DevPlayer[];
  activeGameKey: ApiMatchGameKey;
  setActiveGameKey: (key: ApiMatchGameKey) => void;
  formatScheduledDate: (iso: string) => string;
}

const GAME_KEYS: ApiMatchGameKey[] = ["game1", "game2", "game3"];

/** player_weekly stat columns shown in the submit preview modal (same order as insert). */
const PLAYER_WEEKLY_STAT_COLUMNS: string[] = [
  "singles", "doubles", "triples", "homeruns",
  "walks", "walkshit", "runsbattedin", "runs",
  "successfulbunts", "sacrificeflys", "strikeouts", "gidp",
  "steals", "bigplays", "bobbles", "walljumps",
  "earnedruns", "walksallowed", "battershit", "hitsallowed",
  "outspitched", "strikeoutspitching", "wins",
];

export function DevSectionViewGames({
  selectedMatchId,
  setSelectedMatchId,
  selectedMatchDetail,
  realTeams,
  loadingMatchDetail,
  matchDetailError,
  currentParsedGames,
  rowToPlayerMap,
  handleRowPlayerChange,
  canSubmitGames,
  selectedWeek,
  setSelectedWeek,
  loadingSubmit,
  submitError,
  submitApiMatch,
  submitModalOpen,
  setSubmitModalOpen,
  setSubmitError,
  players,
  activeGameKey,
  setActiveGameKey,
  formatScheduledDate,
}: DevSectionViewGamesProps) {
  if (!selectedMatchId) return null;

  const matchTeam1 = selectedMatchDetail
    ? realTeams.find((t) => t.api_uuid === selectedMatchDetail.team1Id)
    : undefined;
  const matchTeam2 = selectedMatchDetail
    ? realTeams.find((t) => t.api_uuid === selectedMatchDetail.team2Id)
    : undefined;
  const matchRealTeamIds = [matchTeam1?.id, matchTeam2?.id].filter(
    (id): id is string => id != null
  );
  const playersInMatch =
    matchRealTeamIds.length > 0
      ? players.filter((p) => p.team_id != null && matchRealTeamIds.includes(p.team_id))
      : players;

  const submitPreview = useMemo(() => {
    if (!selectedMatchDetail) return null;
    const apiMatchRow = {
      match_uuid: selectedMatchDetail.matchId,
      team1_id: selectedMatchDetail.team1Id ?? "",
      team2_id: selectedMatchDetail.team2Id ?? "",
      team1_name: matchTeam1?.name ?? "—",
      team2_name: matchTeam2?.name ?? "—",
    };
    const playerWeeklyRows = buildPlayerWeeklyFromRowToPlayerMap(
      currentParsedGames,
      rowToPlayerMap,
      selectedMatchId,
      selectedWeek
    );
    const playersById = new Map(players.map((p) => [p.id, p]));
    return {
      apiMatchRow,
      playerWeeklyRows: playerWeeklyRows.map((row) => {
        const p = playersById.get(row.player_id);
        const name = p?.name ?? row.player_id;
        const nickname = p?.nickname ?? null;
        const characterId = p?.character_id ?? null;
        const suffix =
          nickname != null && characterId != null
            ? ` (${nickname}, ${characterId})`
            : nickname != null
              ? ` (${nickname})`
              : characterId != null
                ? ` (${characterId})`
                : "";
        return {
          ...row,
          playerName: `${name}${suffix}`,
        };
      }),
    };
  }, [
    selectedMatchDetail,
    selectedMatchId,
    selectedWeek,
    currentParsedGames,
    rowToPlayerMap,
    matchTeam1?.name,
    matchTeam2?.name,
    players,
  ]);

  return (
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
      <h2 className="text-lg font-medium mb-2">Phase 4.1 — View Games (entry)</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
        Match detail is fetched when you click &quot;View Games&quot; (only when needed).
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Selected: <strong className="font-mono">{selectedMatchId}</strong>
          {loadingMatchDetail && (
            <> · Detail: <strong className="text-zinc-500">loading…</strong></>
          )}
          {matchDetailError && !loadingMatchDetail && (
            <> · Detail: <strong className="text-red-600 dark:text-red-400">error — {matchDetailError}</strong></>
          )}
          {selectedMatchDetail && !loadingMatchDetail && (
            <> · Detail: <strong>loaded</strong> (scheduled {formatScheduledDate(selectedMatchDetail.scheduledDate)})</>
          )}
          {!selectedMatchDetail && !loadingMatchDetail && !matchDetailError && (
            <> · Detail: <strong className="text-amber-600 dark:text-amber-400">waiting…</strong></>
          )}
        </p>
        <button
          type="button"
          onClick={() => setSelectedMatchId(null)}
          className="rounded bg-zinc-300 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-200 px-2 py-1 text-sm font-medium hover:bg-zinc-400 dark:hover:bg-zinc-500"
        >
          Clear selection
        </button>
      </div>
      {selectedMatchDetail && (
        <>
          <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
            <strong>Phase 4.2 — Parsed games:</strong>{" "}
            {GAME_KEYS.map((key) => (
              <span key={key} className="mr-3">
                {key}: <strong>{(currentParsedGames[key] ?? []).length}</strong> rows
              </span>
            ))}
          </p>

          <div className="mt-4">
            <h3 className="text-sm font-medium mb-2">Phase 4.3 — Games view (tabs + table)</h3>
            <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-600 mb-3">
              {GAME_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveGameKey(key)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-t border border-b-0 ${
                    activeGameKey === key
                      ? "bg-zinc-200 dark:bg-zinc-600 border-zinc-300 dark:border-zinc-500"
                      : "bg-zinc-100 dark:bg-zinc-800 border-transparent hover:bg-zinc-150 dark:hover:bg-zinc-700"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-600">
                <thead>
                  <tr className="bg-zinc-200/50 dark:bg-zinc-700/50">
                    <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">Character Name</th>
                    <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">Team Name</th>
                    <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">Player</th>
                  </tr>
                </thead>
                <tbody>
                  {(currentParsedGames[activeGameKey] ?? []).map((row, rowIndex) => {
                    const characterName = String(row["Character Name"] ?? "");
                    const teamName = String(row["Team"] ?? "");
                    const rowKey = `${selectedMatchId}|${activeGameKey}|${rowIndex}`;
                    const selectedPlayerId = rowToPlayerMap[rowKey] ?? "";
                    const prefix = `${selectedMatchId}|`;
                    const selectedInOtherRows = new Set(
                      Object.entries(rowToPlayerMap)
                        .filter(([key]) => key.startsWith(prefix) && key !== rowKey)
                        .map(([, id]) => id)
                        .filter(Boolean)
                    );
                    const dropdownOptions = playersInMatch.filter(
                      (p) => p.id === selectedPlayerId || !selectedInOtherRows.has(p.id)
                    );
                    return (
                      <tr key={rowKey} className="border-t border-zinc-200 dark:border-zinc-600">
                        <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{characterName}</td>
                        <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{teamName}</td>
                        <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">
                          <select
                            value={selectedPlayerId}
                            onChange={(e) =>
                              handleRowPlayerChange(rowKey, e.target.value)
                            }
                            className="w-full min-w-[180px] rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-2 py-1 text-sm"
                          >
                            <option value="">— Select player —</option>
                            {dropdownOptions.map((p) => (
                              <option key={p.id} value={p.id}>
                                {`${p.team ?? ""} -- ${p.nickname ?? ""} -- ${p.name}`}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-zinc-600 dark:text-zinc-400">Week:</span>
                <select
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(Number(e.target.value))}
                  className="rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 px-2 py-1 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={!canSubmitGames}
                onClick={() => {
                  setSubmitError(null);
                  setSubmitModalOpen(true);
                }}
                className="rounded bg-zinc-800 dark:bg-zinc-200 text-zinc-100 dark:text-zinc-800 px-3 py-1.5 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Games
              </button>
              {!canSubmitGames && (
                <span className="text-sm text-zinc-500 dark:text-zinc-500">
                  Select a player for every row in all three games to enable.
                </span>
              )}
            </div>

            {submitModalOpen && submitPreview && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                role="dialog"
                aria-modal="true"
                aria-labelledby="submit-modal-title"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setSubmitModalOpen(false);
                    setSubmitError(null);
                  }
                }}
              >
                <div
                  className="max-h-[95vh] w-full max-w-[95vw] overflow-y-auto rounded-lg border border-zinc-200 dark:border-zinc-600 bg-white dark:bg-zinc-900 p-6 shadow-xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <h2 id="submit-modal-title" className="text-lg font-medium mb-3">
                    Confirm submit
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                    The following data will be inserted. Click Confirm to save to the database.
                  </p>

                  <div className="space-y-4 mb-4">
                    <div>
                      <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                        api_matches (1 row)
                      </h3>
                      <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-600">
                        <thead>
                          <tr className="bg-zinc-100 dark:bg-zinc-800">
                            <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">match_uuid</th>
                            <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">team1</th>
                            <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">team2</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 font-mono text-xs">{submitPreview.apiMatchRow.match_uuid}</td>
                            <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{submitPreview.apiMatchRow.team1_name}</td>
                            <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{submitPreview.apiMatchRow.team2_name}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                        player_weekly ({submitPreview.playerWeeklyRows.length} rows) — Week {selectedWeek}
                      </h3>
                      <div className="overflow-x-auto max-h-[60vh] overflow-y-auto border border-zinc-200 dark:border-zinc-600">
                        <table className="w-full text-sm border-collapse min-w-max">
                          <thead className="sticky top-0 bg-zinc-100 dark:bg-zinc-800">
                            <tr>
                              <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium sticky left-0 bg-zinc-100 dark:bg-zinc-800">Player</th>
                              {PLAYER_WEEKLY_STAT_COLUMNS.map((col) => (
                                <th key={col} className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-right font-medium whitespace-nowrap">{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {submitPreview.playerWeeklyRows.map((row, index) => (
                              <tr key={`player-weekly-${index}`}>
                                <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 sticky left-0 bg-white dark:bg-zinc-900">{row.playerName}</td>
                                {PLAYER_WEEKLY_STAT_COLUMNS.map((col) => (
                                  <td key={col} className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-right">
                                    {row[col as keyof typeof row] != null ? String(row[col as keyof typeof row]) : "—"}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {submitError && (
                    <p className="text-sm text-red-600 dark:text-red-400 mb-3">
                      {submitError}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 justify-end">
                    <button
                      type="button"
                      disabled={loadingSubmit}
                      onClick={() => {
                        setSubmitModalOpen(false);
                        setSubmitError(null);
                      }}
                      className="rounded bg-zinc-300 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-200 px-3 py-1.5 text-sm font-medium hover:bg-zinc-400 dark:hover:bg-zinc-500 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={loadingSubmit}
                      onClick={() => submitApiMatch()}
                      className="rounded bg-zinc-800 dark:bg-zinc-200 text-zinc-100 dark:text-zinc-800 px-3 py-1.5 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-300 disabled:opacity-50"
                    >
                      {loadingSubmit ? "Submitting…" : "Confirm"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
