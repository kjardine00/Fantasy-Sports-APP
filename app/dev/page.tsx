"use client";

import React, { useState } from "react";
import { useDev } from "./hooks/useDev";
import type { ApiMatchGameKey } from "./components/types";

const DevPage = () => {
  const {
    players,
    realTeams,
    apiMatches,
    loadingInitial,
    errorInitial,
    getRealTeamNameByApiId,
    loadingMatches,
    matchesError,
    matchesResponse,
    newMatches,
    matchDetailResponses,
    selectedMatchId,
    setSelectedMatchId,
    selectedMatchDetail,
    currentParsedGames,
    rowToPlayerMap,
    setRowToPlayerMap,
    handleRowPlayerChange,
    canSubmitGames,
    pullMatches,
  } = useDev();

  const [activeGameKey, setActiveGameKey] = useState<ApiMatchGameKey>("game1");

  const formatScheduledDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, {
        dateStyle: "short",
        timeStyle: "short",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 w-full">
      <h1 className="text-2xl font-semibold">Data import (dev)</h1>

      <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
        <h2 className="text-lg font-medium mb-2">Phase 1.1 — Real teams ↔ API team IDs</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
          API <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">team1Id</code> /{" "}
          <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">team2Id</code> (UUIDs) are
          matched to <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">real_teams.api_uuid</code> to
          show <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">real_teams.name</code>.
        </p>
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          Real teams loaded: <strong>{realTeams.length}</strong>.
          Resolver <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">getRealTeamNameByApiId(apiTeamId)</code> —
          e.g. unknown ID → &quot;{getRealTeamNameByApiId("unknown-id")}&quot;.
        </p>
      </section>

      <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
        <h2 className="text-lg font-medium mb-2">Phase 2.1–2.2 — Initial state (loaded on mount)</h2>
        {loadingInitial && (
          <p className="text-sm text-zinc-500 dark:text-zinc-500 mb-2">Loading players, real teams, api matches…</p>
        )}
        {errorInitial && (
          <p className="text-sm text-red-600 dark:text-red-400 mb-2">{errorInitial}</p>
        )}
        <ul className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
          <li><strong>players</strong>: <strong>{players.length}</strong> (DevPlayer[] for dropdowns)</li>
          <li><strong>realTeams</strong>: <strong>{realTeams.length}</strong> (real_teams, id + api_uuid)</li>
          <li><strong>apiMatches</strong>: <strong>{apiMatches.length}</strong> (match_uuid[] from api_matches)</li>
        </ul>
      </section>

      <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
        <h2 className="text-lg font-medium mb-2">Phase 3.1–3.4 — Pull matches from API</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
          Fetch list (mariobaseball.tv/api/data/matches?status=confirmed via /api/dev/matches), filter by api_matches, then fetch detail per new match.
        </p>
        <button
          type="button"
          onClick={pullMatches}
          disabled={loadingMatches}
          className="rounded bg-zinc-800 dark:bg-zinc-200 text-zinc-100 dark:text-zinc-800 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        >
          {loadingMatches ? "Loading…" : "Pull matches from API"}
        </button>
        {matchesError && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-2">{matchesError}</p>
        )}
        {matchesResponse != null && (
          <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
            Matches in response: <strong>{matchesResponse.length}</strong>
            {newMatches.length !== matchesResponse.length && (
              <> · New (not yet imported): <strong>{newMatches.length}</strong></>
            )}
            {matchDetailResponses.length > 0 && (
              <> · Details loaded: <strong>{matchDetailResponses.length}</strong></>
            )}
          </p>
        )}

        {matchDetailResponses.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm border-collapse border border-zinc-200 dark:border-zinc-600">
              <thead>
                <tr className="bg-zinc-200/50 dark:bg-zinc-700/50">
                  <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">matchId</th>
                  <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">team1</th>
                  <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">team2</th>
                  <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">scheduledDate</th>
                  <th className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 text-left font-medium">View Games</th>
                </tr>
              </thead>
              <tbody>
                {matchDetailResponses.map((d) => (
                  <tr key={d.matchId} className="border-t border-zinc-200 dark:border-zinc-600">
                    <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 font-mono text-xs">{d.matchId}</td>
                    <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{getRealTeamNameByApiId(d.team1Id ?? "")}</td>
                    <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{getRealTeamNameByApiId(d.team2Id ?? "")}</td>
                    <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{formatScheduledDate(d.scheduledDate)}</td>
                    <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedMatchId(d.matchId)}
                        className={`rounded px-2 py-1 text-xs font-medium ${selectedMatchId === d.matchId ? "bg-zinc-600 text-zinc-100 dark:bg-zinc-400 dark:text-zinc-900" : "bg-zinc-300 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-400 dark:hover:bg-zinc-500"}`}
                      >
                        View Games
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {selectedMatchId && (
              <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
                Selected match: <strong className="font-mono">{selectedMatchId}</strong> — see Phase 4.1 below.
              </p>
            )}
          </div>
        )}
      </section>

      {selectedMatchId && (
        <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
          <h2 className="text-lg font-medium mb-2">Phase 4.1 — View Games (entry)</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
            “View Games” sets selected match; detail is reused from <code className="bg-zinc-200 dark:bg-zinc-700 px-1 rounded">matchDetailResponses</code>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Selected: <strong className="font-mono">{selectedMatchId}</strong>
              {selectedMatchDetail ? (
                <> · Detail: <strong>loaded</strong> (scheduled {formatScheduledDate(selectedMatchDetail.scheduledDate)})</>
              ) : (
                <> · Detail: <strong className="text-amber-600 dark:text-amber-400">not found</strong> (match not in loaded details)</>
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
                {["game1", "game2", "game3"].map((key) => (
                  <span key={key} className="mr-3">
                    {key}: <strong>{(currentParsedGames[key] ?? []).length}</strong> rows
                  </span>
                ))}
              </p>

              {/* Phase 4.3: Tabs and table per game */}
              <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Phase 4.3 — Games view (tabs + table)</h3>
                <div className="flex gap-1 border-b border-zinc-200 dark:border-zinc-600 mb-3">
                  {(["game1", "game2", "game3"] as ApiMatchGameKey[]).map((key) => (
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
                        const rowKey = selectedMatchId
                          ? `${selectedMatchId}|${activeGameKey}|${rowIndex}`
                          : `|${activeGameKey}|${rowIndex}`;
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
                                {players.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.nickname ? `${p.nickname} - ${p.name} - ${p.team ?? ""}` : `${p.name} - ${p.team ?? ""}`}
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
                {/* Phase 4.4: Submit Games — enabled only when every row has a player */}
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
      )}

      
    </div>
  );
};

export default DevPage;
