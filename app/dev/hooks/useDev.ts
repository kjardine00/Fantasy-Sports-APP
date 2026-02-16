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
  /** Phase 4.4: Row → player mapping. Key: matchId|gameKey|rowIndex, value: players.id. */
  const [rowToPlayerMap, setRowToPlayerMap] = useState<Record<string, string>>({});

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
   * Phase 3.2: Fetch matches list, filter by apiMatches, store as newMatches.
   * Phase 3.3: For each new match, fetch detail (GET /api/matches/{matchId}) sequentially;
   * collect into matchDetailResponses. Show loading/error globally.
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

      const details: ApiMatchDetailResponse[] = [];
      for (const m of filtered) {
        const detailRes = await fetch(`/api/matches/${m.matchId}`);
        const detailJson = await detailRes.json();
        if (!detailRes.ok) {
          setMatchesError(detailJson.error ?? `Failed to fetch match ${m.matchId}`);
          setMatchDetailResponses(details);
          return;
        }
        if (!detailJson.success || detailJson.data == null) {
          setMatchesError(`Invalid detail response for match ${m.matchId}`);
          setMatchDetailResponses(details);
          return;
        }
        details.push(detailJson.data as ApiMatchDetailResponse);
      }
      setMatchDetailResponses(details);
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
    currentParsedGames,
    rowToPlayerMap,
    setRowToPlayerMap,
    handleRowPlayerChange,
    canSubmitGames,
    pullMatches,
  };
}
