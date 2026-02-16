"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import type { RealTeam } from "@/lib/types";
import type { DevPlayer } from "@/app/dev/components/types";
import type {
  ApiMatchListEntry,
  ApiMatchDetailResponse,
  ApiMatchGameKey,
} from "@/app/dev/components/types";
import { parseGameCsvToJson } from "@/app/api/matches/csv-parser";

/**
 * Dev data import hook.
 * Phase 1.1: Real teams ↔ API team IDs.
 * Phase 2.1–2.2: Initial state and fetch on mount.
 * Phase 3.1: Pull matches — button, loadingMatches, matchesError, matchesResponse.
 */
export function useDev() {
  const [players, setPlayers] = useState<DevPlayer[]>([]);
  const [realTeams, setRealTeams] = useState<RealTeam[]>([]);
  const [apiMatches, setApiMatches] = useState<string[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [errorInitial, setErrorInitial] = useState<string | null>(null);

  const [loadingMatches, setLoadingMatches] = useState(false);
  const [matchesError, setMatchesError] = useState<string | null>(null);
  const [matchesResponse, setMatchesResponse] = useState<ApiMatchListEntry[] | null>(null);
  const [newMatches, setNewMatches] = useState<ApiMatchListEntry[]>([]);
  const [matchDetailResponses, setMatchDetailResponses] = useState<ApiMatchDetailResponse[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [loadingMatchDetail, setLoadingMatchDetail] = useState(false);
  const [matchDetailError, setMatchDetailError] = useState<string | null>(null);
  /** Phase 4.4: Row → player mapping. Key: matchId|gameKey|rowIndex, value: players.id. */
  const [rowToPlayerMap, setRowToPlayerMap] = useState<Record<string, string>>({});
  /** Phase 5.1: Week number for player_weekly (1–7). */
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  /** Phase 5.2/5.4: Submit Games (api_matches insert) loading and error. */
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  /** Phase 5.4: Confirm modal open (preview before submit). */
  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  /** Phase 4.1: Selected match detail (reused from matchDetailResponses). Single source of truth for View Games / Submit Games. */
  const selectedMatchDetail = useMemo(
    () =>
      matchDetailResponses.find((m) => m.matchId === selectedMatchId) ?? null,
    [matchDetailResponses, selectedMatchId]
  );

  /** Phase 4.2: Parsed games from selected match detail (game1, game2, game3 CSV → row objects). */
  const GAME_KEYS: ApiMatchGameKey[] = ["game1", "game2", "game3"];
  const currentParsedGames = useMemo(() => {
    if (!selectedMatchDetail?.games) return {};
    const games = selectedMatchDetail.games;
    const result: Record<string, Record<string, string | number>[]> = {};
    for (const key of GAME_KEYS) {
      const csv = games[key];
      result[key] = parseGameCsvToJson(
        typeof csv === "string" ? csv : ""
      );
    }
    return result;
  }, [selectedMatchDetail]);

  /** Phase 4.4: Update row's player and auto-fill same Character Name + Team in other games. */
  const handleRowPlayerChange = useCallback(
    (rowKey: string, playerId: string) => {
      setRowToPlayerMap((prev) => {
        const next = { ...prev, [rowKey]: playerId };
        if (!selectedMatchId) return next;
        const parts = rowKey.split("|");
        if (parts.length < 3) return next;
        const [, gameKey, rowIndexStr] = parts;
        const rowIndex = parseInt(rowIndexStr, 10);
        const rows = currentParsedGames[gameKey];
        if (!rows || !rows[rowIndex]) return next;
        const charName = String(rows[rowIndex]["Character Name"] ?? "");
        const teamName = String(rows[rowIndex]["Team"] ?? "");
        for (const gk of GAME_KEYS) {
          const gameRows = currentParsedGames[gk] ?? [];
          gameRows.forEach((row, idx) => {
            if (
              String(row["Character Name"] ?? "") === charName &&
              String(row["Team"] ?? "") === teamName
            ) {
              next[`${selectedMatchId}|${gk}|${idx}`] = playerId;
            }
          });
        }
        return next;
      });
    },
    [selectedMatchId, currentParsedGames]
  );

  /** Phase 4.4: True when every row in all three games has a selected player. */
  const canSubmitGames = useMemo(() => {
    if (!selectedMatchId) return false;
    for (const gk of GAME_KEYS) {
      const rows = currentParsedGames[gk] ?? [];
      for (let i = 0; i < rows.length; i++) {
        if (!rowToPlayerMap[`${selectedMatchId}|${gk}|${i}`]) return false;
      }
    }
    return true;
  }, [selectedMatchId, currentParsedGames, rowToPlayerMap]);

  /** Clear row→player mapping when selected match changes. */
  useEffect(() => {
    setRowToPlayerMap({});
  }, [selectedMatchId]);

  /** Fetch match detail only when user clicks "View Games" (lazy load to avoid excess API calls). */
  useEffect(() => {
    if (!selectedMatchId) return;
    const alreadyHave = matchDetailResponses.some((m) => m.matchId === selectedMatchId);
    if (alreadyHave) return;

    let cancelled = false;
    setMatchDetailError(null);
    setLoadingMatchDetail(true);

    (async () => {
      try {
        const res = await fetch(`/api/matches/${selectedMatchId}`);
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setMatchDetailError(json.error ?? `Failed to fetch match ${selectedMatchId}`);
          return;
        }
        if (!json.success || json.data == null) {
          setMatchDetailError(`Invalid detail response for match ${selectedMatchId}`);
          return;
        }
        setMatchDetailResponses((prev) => [...prev, json.data as ApiMatchDetailResponse]);
      } catch (e) {
        if (!cancelled) {
          setMatchDetailError(e instanceof Error ? e.message : "Failed to fetch match detail");
        }
      } finally {
        if (!cancelled) setLoadingMatchDetail(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedMatchId, matchDetailResponses]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setErrorInitial(null);
      try {
        const [playersRes, realTeamsRes, apiMatchesRes] = await Promise.all([
          fetch("/api/dev/players"),
          fetch("/api/dev/real-teams"),
          fetch("/api/dev/api-matches"),
        ]);

        if (cancelled) return;

        const playersJson = await playersRes.json();
        const realTeamsJson = await realTeamsRes.json();
        const apiMatchesJson = await apiMatchesRes.json();

        if (!playersRes.ok) {
          setErrorInitial(playersJson.error ?? "Failed to load players");
          return;
        }
        if (!realTeamsRes.ok) {
          setErrorInitial(realTeamsJson.error ?? "Failed to load real teams");
          return;
        }
        if (!apiMatchesRes.ok) {
          setErrorInitial(apiMatchesJson.error ?? "Failed to load api matches");
          return;
        }

        if (playersJson.success && playersJson.data != null)
          setPlayers(playersJson.data);
        if (realTeamsJson.success && realTeamsJson.data != null)
          setRealTeams(realTeamsJson.data);
        if (apiMatchesJson.success && apiMatchesJson.data != null)
          setApiMatches(apiMatchesJson.data);
      } catch (e) {
        if (!cancelled) {
          setErrorInitial(
            e instanceof Error ? e.message : "Failed to load initial data"
          );
        }
      } finally {
        if (!cancelled) setLoadingInitial(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  /**
   * Resolve an API team ID (team1Id/team2Id from external API) to real_teams.name.
   * Lookup is by real_teams.api_uuid. Returns "Unknown team" if not found.
   */
  const getRealTeamNameByApiId = useCallback(
    (apiTeamId: string): string => {
      if (!apiTeamId) return "—";
      const team = realTeams.find(
        (t) => t.api_uuid != null && t.api_uuid === apiTeamId
      );
      return team?.name ?? "Unknown team";
    },
    [realTeams]
  );

  /**
   * Phase 5.2 + 5.3: Insert api_matches, then aggregate and upsert player_weekly for selected week.
   * On success, refetches apiMatches so this match is no longer "new".
   */
  const submitApiMatch = useCallback(async () => {
    if (!selectedMatchDetail || !selectedMatchId) return;
    setSubmitError(null);
    setLoadingSubmit(true);
    try {
      const matchRes = await fetch("/api/dev/api-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          match_uuid: selectedMatchDetail.matchId,
          team1_id: selectedMatchDetail.team1Id ?? "",
          team2_id: selectedMatchDetail.team2Id ?? "",
        }),
      });
      const matchJson = await matchRes.json();
      if (!matchRes.ok) {
        setSubmitError(matchJson.error ?? "Failed to save match");
        return;
      }
      if (!matchJson.success) {
        setSubmitError(matchJson.error ?? "Failed to save match");
        return;
      }

      const weeklyRes = await fetch("/api/dev/player-weekly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          week_number: selectedWeek,
          selected_match_id: selectedMatchId,
          row_to_player_map: rowToPlayerMap,
          current_parsed_games: currentParsedGames,
        }),
      });
      const weeklyJson = await weeklyRes.json();
      if (!weeklyRes.ok) {
        setSubmitError(weeklyJson.error ?? "Failed to save player weekly stats");
        return;
      }
      if (!weeklyJson.success) {
        setSubmitError(weeklyJson.error ?? "Failed to save player weekly stats");
        return;
      }

      setApiMatches((prev) => [...prev, selectedMatchId]);
      setNewMatches((prev) => prev.filter((m) => m.matchId !== selectedMatchId));
      setMatchDetailResponses((prev) =>
        prev.filter((m) => m.matchId !== selectedMatchId)
      );
      setSelectedMatchId(null);
      setSubmitModalOpen(false);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setLoadingSubmit(false);
    }
  }, [
    selectedMatchDetail,
    selectedMatchId,
    selectedWeek,
    rowToPlayerMap,
    currentParsedGames,
  ]);

  /**
   * Phase 3.2: Fetch matches list only; filter by apiMatches, store as newMatches.
   * Match detail (GET /api/matches/{matchId}) is fetched only when user clicks "View Games".
   */
  const pullMatches = useCallback(async () => {
    setMatchesError(null);
    setLoadingMatches(true);
    setMatchDetailResponses([]);
    try {
      const res = await fetch("/api/dev/matches");
      const json = await res.json();
      if (!res.ok) {
        setMatchesError(json.error ?? "Failed to fetch matches");
        return;
      }
      if (!json.success || json.data == null) {
        setMatchesError("Invalid response from matches API");
        return;
      }
      const list = json.data as ApiMatchListEntry[];
      setMatchesResponse(list);
      const existingSet = new Set(apiMatches);
      const filtered = list.filter((m) => !existingSet.has(m.matchId));
      setNewMatches(filtered);
    } catch (e) {
      setMatchesError(e instanceof Error ? e.message : "Failed to fetch matches");
    } finally {
      setLoadingMatches(false);
    }
  }, [apiMatches]);

  return {
    players,
    setPlayers,
    realTeams,
    setRealTeams,
    apiMatches,
    setApiMatches,
    loadingInitial,
    errorInitial,
    getRealTeamNameByApiId,
    loadingMatches,
    matchesError,
    matchesResponse,
    setMatchesResponse,
    newMatches,
    setNewMatches,
    matchDetailResponses,
    setMatchDetailResponses,
    selectedMatchId,
    setSelectedMatchId,
    selectedMatchDetail,
    loadingMatchDetail,
    matchDetailError,
    currentParsedGames,
    rowToPlayerMap,
    setRowToPlayerMap,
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
    pullMatches,
  };
}
