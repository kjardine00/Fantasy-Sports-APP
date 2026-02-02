"use client";

import ButtonDefault from "../components/Default/ButtonDefault";
import {
  extractGamesFromMatchResponse,
  matchResponseToParsedGames,
  type MatchResponse,
} from "../api/matches/csv-parser";
import { useState } from "react";

type MatchListItem = {
  matchId: string;
  status: string;
  scheduledDate: string;
  eventName: string;
  matchesPerEvent: number;
  statsComplete: boolean;
};

export default function TestCsvParserPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [matchMeta, setMatchMeta] = useState<MatchResponse | null>(null);
  const [extractedGames, setExtractedGames] = useState<
    { gameKey: string; csvData: string }[]
  >([]);
  const [parsedGames, setParsedGames] = useState<
    Record<string, Record<string, string | number>[]>
  >({});
  const [activeGame, setActiveGame] = useState<string | null>(null);

  // Live API flow
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMatch, setLoadingMatch] = useState(false);
  const [matchesList, setMatchesList] = useState<MatchListItem[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [afterDate, setAfterDate] = useState("");

  const setParsedResult = (match: MatchResponse) => {
    setMatchMeta(match);
    const extracted = extractGamesFromMatchResponse(match);
    setExtractedGames(extracted);
    const parsed = matchResponseToParsedGames(match);
    setParsedGames(parsed);
    setActiveGame(extracted[0]?.gameKey ?? null);
  };

  const runSampleTest = async () => {
    setLoading(true);
    setError(null);
    setMatchMeta(null);
    setExtractedGames([]);
    setParsedGames({});
    setActiveGame(null);

    try {
      const res = await fetch("/api/matches/sample");
      const json = await res.json();
      if (!json.success || !json.data) {
        setError(json.error ?? "No data returned");
        return;
      }
      setParsedResult(json.data as MatchResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchesList = async () => {
    setLoadingList(true);
    setError(null);
    setMatchesList([]);
    setSelectedMatchId(null);
    setMatchMeta(null);
    setExtractedGames([]);
    setParsedGames({});
    setActiveGame(null);

    try {
      const params = new URLSearchParams();
      if (afterDate.trim()) params.set("after", afterDate.trim());
      params.set("statsComplete", "true");
      const res = await fetch(`/api/matches?${params.toString()}`);
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) {
        setError(json.error ?? "No matches returned");
        return;
      }
      setMatchesList(json.data);
      if (json.data.length > 0) {
        setSelectedMatchId(json.data[0].matchId);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoadingList(false);
    }
  };

  const fetchMatchAndParse = async () => {
    if (!selectedMatchId) return;
    setLoadingMatch(true);
    setError(null);

    try {
      const res = await fetch(`/api/matches/${encodeURIComponent(selectedMatchId)}`);
      const json = await res.json();
      if (!json.success || !json.data) {
        setError(json.error ?? "No match data returned");
        return;
      }
      setParsedResult(json.data as MatchResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoadingMatch(false);
    }
  };

  return (
    <div className="p-4 m-4 max-w-6xl">
      <h1 className="text-2xl font-bold mb-4">Match parsing test</h1>

      {/* Live API flow */}
      <section className="mb-8 p-4 rounded-lg border border-neutral-600 bg-neutral-800/50">
        <h2 className="text-lg font-semibold mb-2">1. Fetch from API (full flow)</h2>
        <p className="text-sm opacity-90 mb-3">
          Fetches the matches list from{" "}
          <code className="bg-neutral-700 px-1.5 py-0.5 rounded text-xs">twitchassblast.com/api/data/matches</code>
          , then a single match from{" "}
          <code className="bg-neutral-700 px-1.5 py-0.5 rounded text-xs">/api/data/matches/&#123;matchId&#125;</code>
          , and parses <code className="bg-neutral-700 px-1.5 py-0.5 rounded text-xs">game1</code>,{" "}
          <code className="bg-neutral-700 px-1.5 py-0.5 rounded text-xs">game2</code>,{" "}
          <code className="bg-neutral-700 px-1.5 py-0.5 rounded text-xs">game3</code> CSV like the cron job.
        </p>
        <div className="flex flex-wrap items-end gap-3 mb-3">
          <div>
            <label className="block text-xs opacity-80 mb-1">Optional: only matches after date</label>
            <input
              type="text"
              placeholder="e.g. 2026-01-01T00:00:00Z"
              value={afterDate}
              onChange={(e) => setAfterDate(e.target.value)}
              className="px-3 py-1.5 rounded bg-neutral-700 text-neutral-100 border border-neutral-600 text-sm w-56"
            />
          </div>
          <ButtonDefault onClick={fetchMatchesList} disabled={loadingList}>
            {loadingList ? "Fetching…" : "Fetch matches list"}
          </ButtonDefault>
        </div>
        {matchesList.length > 0 && (
          <>
            <p className="text-sm opacity-90 mb-2">
              {matchesList.length} match(es). Select one, then fetch & parse:
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {matchesList.map((m) => (
                <button
                  key={m.matchId}
                  type="button"
                  onClick={() => setSelectedMatchId(m.matchId)}
                  className={`px-3 py-1.5 rounded text-sm font-medium ${
                    selectedMatchId === m.matchId
                      ? "bg-primary text-primary-content"
                      : "bg-neutral-700 text-neutral-100 hover:bg-neutral-600 border border-neutral-600"
                  }`}
                >
                  {m.eventName || m.matchId.slice(0, 8)}…
                </button>
              ))}
            </div>
            <ButtonDefault
              onClick={fetchMatchAndParse}
              disabled={loadingMatch || !selectedMatchId}
            >
              {loadingMatch ? "Fetching & parsing…" : "Fetch match detail & parse"}
            </ButtonDefault>
          </>
        )}
      </section>

      {/* Sample (file) */}
      <section className="mb-6">
        <h2 className="text-lg font-semibold mb-2">2. Sample from file</h2>
        <p className="text-sm opacity-90 mb-4">
          Loads{" "}
          <code className="bg-neutral-700 text-neutral-100 px-1.5 py-0.5 rounded text-xs">
            api_responses/matches-&#123;matchId&#125;.json
          </code>{" "}
          and parses the same way.
        </p>
        <ButtonDefault onClick={runSampleTest} disabled={loading}>
          {loading ? "Loading…" : "Load & parse match sample"}
        </ButtonDefault>
      </section>

      {error && (
        <div
          className="p-3 mb-4 rounded bg-error/20 text-error-content border border-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {matchMeta && (
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Match meta</h2>
          <pre className="p-4 bg-neutral-800 text-neutral-100 rounded text-base font-mono overflow-x-auto leading-relaxed border border-neutral-600">
            {JSON.stringify(
              {
                matchId: matchMeta.matchId,
                status: matchMeta.status,
                scheduledDate: matchMeta.scheduledDate,
                eventName: matchMeta.eventName,
                matchesPerEvent: matchMeta.matchesPerEvent,
                statsComplete: matchMeta.statsComplete,
              },
              null,
              2
            )}
          </pre>
        </section>
      )}

      {extractedGames.length > 0 && (
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Extracted games</h2>
          <p className="text-sm opacity-90 mb-2">
            {extractedGames.length} game(s):{" "}
            {extractedGames.map((g) => g.gameKey).join(", ")}
          </p>
          <div className="flex gap-2 flex-wrap">
            {extractedGames.map(({ gameKey }) => (
              <button
                key={gameKey}
                type="button"
                onClick={() => setActiveGame(gameKey)}
                className={`px-3 py-1.5 rounded text-sm font-medium ${
                  activeGame === gameKey
                    ? "bg-primary text-primary-content"
                    : "bg-neutral-700 text-neutral-100 hover:bg-neutral-600 border border-neutral-600"
                }`}
              >
                {gameKey}
              </button>
            ))}
          </div>
        </section>
      )}

      {activeGame && parsedGames[activeGame] && (
        <section className="mb-6">
          <h2 className="text-lg font-semibold mb-2">
            Parsed rows: {activeGame}
          </h2>
          <p className="text-sm opacity-90 mb-2">
            {parsedGames[activeGame].length} row(s) with named keys from CSV
            header.
          </p>
          <div className="overflow-x-auto rounded border border-neutral-600 bg-neutral-800">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-neutral-700 text-neutral-100">
                  {Object.keys(parsedGames[activeGame][0] ?? {}).map((key) => (
                    <th
                      key={key}
                      className="text-left p-2 border-b border-neutral-600 whitespace-nowrap"
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedGames[activeGame].map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-neutral-600 hover:bg-neutral-700/50"
                  >
                    {Object.values(row).map((val, j) => (
                      <td
                        key={j}
                        className="p-2 whitespace-nowrap max-w-48 truncate text-neutral-100"
                        title={String(val)}
                      >
                        {String(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
