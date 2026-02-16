"use client";

import type {
  ApiMatchDetailResponse,
  ApiMatchGameKey,
  CurrentParsedGames,
  DevPlayer,
} from "./types";
import type { RealTeam } from "@/lib/types";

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
  players: DevPlayer[];
  activeGameKey: ApiMatchGameKey;
  setActiveGameKey: (key: ApiMatchGameKey) => void;
  formatScheduledDate: (iso: string) => string;
}

const GAME_KEYS: ApiMatchGameKey[] = ["game1", "game2", "game3"];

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
                            {playersInMatch.map((p) => (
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
            <div className="mt-3 flex items-center gap-3">
              <button
                type="button"
                disabled={!canSubmitGames}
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
          </div>
        </>
      )}
    </section>
  );
}
