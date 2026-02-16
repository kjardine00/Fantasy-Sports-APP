"use client";

import type { ApiMatchDetailResponse, ApiMatchListEntry } from "./types";

interface DevSectionPullMatchesProps {
  loadingMatches: boolean;
  matchesError: string | null;
  matchesResponseCount: number | null;
  newMatches: ApiMatchListEntry[];
  matchDetailResponses: ApiMatchDetailResponse[];
  selectedMatchId: string | null;
  setSelectedMatchId: (id: string | null) => void;
  getRealTeamNameByApiId: (apiTeamId: string) => string;
  pullMatches: () => void;
  formatScheduledDate: (iso: string) => string;
}

export function DevSectionPullMatches({
  loadingMatches,
  matchesError,
  matchesResponseCount,
  newMatches,
  matchDetailResponses,
  selectedMatchId,
  setSelectedMatchId,
  getRealTeamNameByApiId,
  pullMatches,
  formatScheduledDate,
}: DevSectionPullMatchesProps) {
  return (
    <section className="rounded-lg border border-zinc-200 dark:border-zinc-700 p-4 bg-zinc-50 dark:bg-zinc-900/50">
      <h2 className="text-lg font-medium mb-2">Phase 3.1–3.4 — Pull matches from API</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
        Fetch list only; match detail is requested when you click &quot;View Games&quot;.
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
      {matchesResponseCount != null && (
        <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
          Matches in response: <strong>{matchesResponseCount}</strong>
          {newMatches.length !== matchesResponseCount && (
            <> · New (not yet imported): <strong>{newMatches.length}</strong></>
          )}
          {matchDetailResponses.length > 0 && (
            <> · Details loaded (cached): <strong>{matchDetailResponses.length}</strong></>
          )}
        </p>
      )}

      {newMatches.length > 0 && (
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
              {[...newMatches]
                .sort(
                  (a, b) =>
                    new Date(a.scheduledDate).getTime() -
                    new Date(b.scheduledDate).getTime()
                )
                .map((m) => (
                <tr key={m.matchId} className="border-t border-zinc-200 dark:border-zinc-600">
                  <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5 font-mono text-xs">{m.matchId}</td>
                  <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{getRealTeamNameByApiId(m.team1Id ?? "")}</td>
                  <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{getRealTeamNameByApiId(m.team2Id ?? "")}</td>
                  <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">{formatScheduledDate(m.scheduledDate)}</td>
                  <td className="border border-zinc-200 dark:border-zinc-600 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedMatchId(m.matchId)}
                      className={`rounded px-2 py-1 text-xs font-medium ${selectedMatchId === m.matchId ? "bg-zinc-600 text-zinc-100 dark:bg-zinc-400 dark:text-zinc-900" : "bg-zinc-300 dark:bg-zinc-600 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-400 dark:hover:bg-zinc-500"}`}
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
  );
}
