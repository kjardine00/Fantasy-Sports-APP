"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useRosterCard } from "./UseRosterCard";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { LineupState } from "./types";
import WeekRange from "./WeekRange";
import SetLineUp from "./SetLineUp";
import { isLockedForWeek } from "./Drag&DropLineUp/BenchZone";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import ProposeTradeModal from "@/app/components/ProposeTradeModal/ProposeTradeModal";
import TradesModal, { type PendingTradeRow } from "@/app/components/TradesModal";
import { ArrowLeftRight, Save, X, SquarePen, FileText, Copy, Shuffle } from "lucide-react";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import {
  getAllEnrichedRostersByWeekAction,
  copyLastWeekRosterAction,
  getEnrichedRosterForWeekAction,
  setRandomLineupForMemberAction,
} from "@/lib/server_actions/roster_actions";
import { getPlayerWeeklyByPlayerIdsAndWeekAction } from "@/lib/server_actions/player_weekly_actions";
import { getPendingTradesEnrichedForUserAction } from "@/lib/server_actions/trade_actions";
import { PlayerWeekly } from "@/lib/types";
import { useLeague } from "@/app/league/[shortCode]/LeagueContext";
import { enrichedRosterToTradeRows } from "@/app/components/ProposeTradeModal/mockTradePlayers";

interface RosterCardProps {
  week: number;
  roster: EnrichedRosterPlayer[];
  leagueId: string;
  userId: string;
  isOwnTeam?: boolean;
  /** When viewing another team's page, pass their team name for the trade modal */
  otherTeamName?: string;
  /** When viewing another team's page, pass their member id to preselect in the trade modal */
  otherTeamId?: string;
  /** When provided, trade modals are controlled by parent (e.g. TeamPageContent); trade buttons are not rendered here */
  tradesModalOpen?: boolean;
  setTradesModalOpen?: (open: boolean) => void;
  proposeTradeOpen?: boolean;
  setProposeTradeOpen?: (open: boolean) => void;
  pendingTradesList?: PendingTradeRow[];
  setPendingTradesList?: (list: PendingTradeRow[]) => void;
  onCloseTradesModal?: () => void;
}

const RosterCard = ({
  week,
  roster,
  leagueId,
  userId,
  isOwnTeam = true,
  otherTeamName,
  otherTeamId,
  tradesModalOpen: controlledTradesModalOpen,
  setTradesModalOpen: controlledSetTradesModalOpen,
  proposeTradeOpen: controlledProposeTradeOpen,
  setProposeTradeOpen: controlledSetProposeTradeOpen,
  pendingTradesList: controlledPendingTradesList,
  setPendingTradesList: controlledSetPendingTradesList,
  onCloseTradesModal,
}: RosterCardProps) => {
  const { allMembers, leagueMember, league, isCommissioner } = useLeague();
  const startWeek = league?.start_week ?? 1;
  const otherTeams = useMemo(() => {
    return allMembers
      .filter((m) => m.id !== leagueMember.id && m.status !== "Deleted")
      .map((m) => ({
        id: m.id,
        teamName: m.team_name ?? "Team",
        userId: m.user_id,
        teamIcon: m.team_icon ?? null,
      }));
  }, [allMembers, leagueMember.id]);

  const [internalProposeTradeOpen, setInternalProposeTradeOpen] = useState(false);
  const [internalTradesModalOpen, setInternalTradesModalOpen] = useState(false);
  const [internalPendingTradesList, setInternalPendingTradesList] = useState<PendingTradeRow[]>([]);

  const isTradeStateControlled =
    controlledTradesModalOpen !== undefined &&
    controlledSetTradesModalOpen !== undefined &&
    controlledProposeTradeOpen !== undefined &&
    controlledSetProposeTradeOpen !== undefined &&
    controlledPendingTradesList !== undefined &&
    controlledSetPendingTradesList !== undefined;

  const tradesModalOpen = isTradeStateControlled ? controlledTradesModalOpen! : internalTradesModalOpen;
  const setTradesModalOpen = isTradeStateControlled ? controlledSetTradesModalOpen! : setInternalTradesModalOpen;
  const proposeTradeOpen = isTradeStateControlled ? controlledProposeTradeOpen! : internalProposeTradeOpen;
  const setProposeTradeOpen = isTradeStateControlled ? controlledSetProposeTradeOpen! : setInternalProposeTradeOpen;
  const pendingTradesList = isTradeStateControlled ? controlledPendingTradesList! : internalPendingTradesList;
  const setPendingTradesList = isTradeStateControlled ? controlledSetPendingTradesList! : setInternalPendingTradesList;

  const router = useRouter();
  const [weekNumber, setWeekNumber] = useState(week);
  const [copyLastWeekLoading, setCopyLastWeekLoading] = useState(false);
  const [setRandomLineupLoading, setSetRandomLineupLoading] = useState(false);
  // Cache all rosters by week number (index = week number) - use ref to avoid dependency issues
  const rostersByWeekRef = useRef<Map<number, EnrichedRosterPlayer[]>>(new Map());
  const [cacheVersion, setCacheVersion] = useState(0); // Used to trigger re-renders when cache updates
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const cacheInitializedRef = useRef(false);
  const initialWeekRef = useRef(week);
  const initialRosterRef = useRef(roster);

  // Update refs when props change (for fallback scenarios)
  useEffect(() => {
    initialWeekRef.current = week;
    initialRosterRef.current = roster;
  }, [week, roster]);

  // Clamp selected week to league start week (don't show weeks before start_week)
  useEffect(() => {
    if (weekNumber < startWeek) {
      setWeekNumber(startWeek);
    }
  }, [startWeek, weekNumber]);

  const MAX_WEEKS = 7;

  // Load all rosters upfront on mount
  useEffect(() => {
    setIsLoading(true);
    const currentWeek = initialWeekRef.current;
    const currentRoster = initialRosterRef.current;

    getAllEnrichedRostersByWeekAction(leagueId, userId, MAX_WEEKS)
      .then((result) => {
        if (result.data) {
          const weekMap = new Map<number, EnrichedRosterPlayer[]>();
          // Build cache by explicit week index (1..maxWeeks); result.data may be sparse/object after serialization
          for (let w = 1; w <= MAX_WEEKS; w++) {
            const weekRoster = result.data[w];
            if (weekRoster && Array.isArray(weekRoster)) {
              weekMap.set(w, weekRoster);
            }
          }
          // If no data for current week, use the prop roster
          if (!weekMap.has(currentWeek)) {
            weekMap.set(currentWeek, currentRoster);
          }
          rostersByWeekRef.current = weekMap;
          setCacheVersion((prev) => prev + 1);
          cacheInitializedRef.current = true;
        }
      })
      .catch((error) => {
        console.error("Failed to fetch all rosters:", error);
        // Fallback: use prop roster
        const weekMap = new Map<number, EnrichedRosterPlayer[]>();
        weekMap.set(currentWeek, currentRoster);
        rostersByWeekRef.current = weekMap;
        setCacheVersion((prev) => prev + 1);
        cacheInitializedRef.current = true;
      })
      .finally(() => {
        setIsLoading(false);
        setIsInitialLoad(false);
      });
  }, [leagueId, userId]); // Only run once on mount

  // Fetch pending trades (enriched) for indicator and modal when state is not controlled (own team only)
  useEffect(() => {
    if (isTradeStateControlled || !isOwnTeam || !leagueId) return;
    getPendingTradesEnrichedForUserAction(leagueId)
      .then((result) => {
        if (result.data) setPendingTradesList(result.data);
      })
      .catch(() => {});
  }, [leagueId, isOwnTeam, isTradeStateControlled]);

  // Get current week's roster from cache
  const localRoster = useMemo(() => {
    const cached = rostersByWeekRef.current.get(weekNumber);
    if (cached) {
      return cached;
    }
    // Fallback to prop roster if cache doesn't have this week yet
    return weekNumber === week ? roster : [];
  }, [weekNumber, roster, week, cacheVersion]); // cacheVersion triggers update when cache changes

  // When selected week is missing from cache or has empty roster, fetch that week on demand
  // (base roster with everyone benched when no roster_snapshots, or snapshot data when saved).
  const [weekFetching, setWeekFetching] = useState<number | null>(null);
  useEffect(() => {
    if (!cacheInitializedRef.current) return;
    const cached = rostersByWeekRef.current.get(weekNumber);
    const hasValidRoster = cached && Array.isArray(cached) && cached.length > 0;
    if (hasValidRoster || weekFetching === weekNumber) return;
    setWeekFetching(weekNumber);
    getEnrichedRosterForWeekAction(leagueId, userId, weekNumber)
      .then((result) => {
        if (result.data && Array.isArray(result.data)) {
          rostersByWeekRef.current.set(weekNumber, result.data);
          setCacheVersion((prev) => prev + 1);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch roster for week", weekNumber, err);
      })
      .finally(() => {
        setWeekFetching(null);
      });
  }, [weekNumber, leagueId, userId, weekFetching]);

  // Player IDs from current roster (for player_weekly fetch)
  const rosterPlayerIds = useMemo(
    () => localRoster.map((r) => r.player?.id).filter(Boolean) as string[],
    [localRoster]
  );

  const [playerWeeklyByPlayerId, setPlayerWeeklyByPlayerId] = useState<
    Record<string, PlayerWeekly>
  >({});
  const [playerWeeklyLoading, setPlayerWeeklyLoading] = useState(false);

  // Fetch player_weekly for current week and roster when week or roster changes
  useEffect(() => {
    if (rosterPlayerIds.length === 0) {
      setPlayerWeeklyByPlayerId({});
      setPlayerWeeklyLoading(false);
      return;
    }
    setPlayerWeeklyLoading(true);
    getPlayerWeeklyByPlayerIdsAndWeekAction(rosterPlayerIds, weekNumber)
      .then((result) => {
        if (result.data) {
          const map = Object.fromEntries(
            result.data.map((pw) => [pw.player_id, pw])
          );
          setPlayerWeeklyByPlayerId(map);
        } else {
          setPlayerWeeklyByPlayerId({});
        }
      })
      .catch(() => {
        setPlayerWeeklyByPlayerId({});
      })
      .finally(() => {
        setPlayerWeeklyLoading(false);
      });
  }, [weekNumber, rosterPlayerIds]);

  const yourRosterForTrade = useMemo(
    () => enrichedRosterToTradeRows(localRoster),
    [localRoster]
  );

  /** Count of pending trades where we are the recipient (to_user_id) — used for indicator. */
  const incomingPendingCount = useMemo(
    () => pendingTradesList.filter((t) => !t.proposedByMe).length,
    [pendingTradesList]
  );

  // Update cache when roster prop changes (from server refresh) - only for initial week
  useEffect(() => {
    if (cacheInitializedRef.current && weekNumber === week) {
      rostersByWeekRef.current.set(week, roster);
      setCacheVersion((prev) => prev + 1);
    }
  }, [roster, week, weekNumber]);

  // Update cache for a specific week
  const updateWeekCache = useCallback((weekNum: number, weekRoster: EnrichedRosterPlayer[]) => {
    rostersByWeekRef.current.set(weekNum, weekRoster);
    setCacheVersion((prev) => prev + 1);
  }, []);

  const {
    editMode,
    lineupState,
    showSaveModal,
    enterEditMode,
    exitEditMode,
    updateLineupState,
    handleSave,
    handleCancelSave,
    handleConfirmSave,
  } = useRosterCard({ 
    roster: localRoster, 
    setLocalRoster: (newRoster) => updateWeekCache(weekNumber, newRoster),
    leagueId,
    userId,
    weekNumber,
    startingPlayers: league?.starting_players ?? 8,
    onSaveSuccess: (savedRoster) => {
      // Update cache with saved roster
      updateWeekCache(weekNumber, savedRoster);
    },
  });

  const handleCopyLastWeek = useCallback(async () => {
    if (weekNumber <= startWeek) return;
    setCopyLastWeekLoading(true);
    try {
      const result = await copyLastWeekRosterAction(leagueId, userId, weekNumber);
      if (result.error || !result.data) {
        console.error("Failed to copy last week roster:", result.error);
        return;
      }
      const refreshed = await getEnrichedRosterForWeekAction(leagueId, userId, weekNumber);
      if (refreshed.data) {
        updateWeekCache(weekNumber, refreshed.data);
      }
    } catch (err) {
      console.error("Copy last week failed:", err);
    } finally {
      setCopyLastWeekLoading(false);
    }
  }, [leagueId, userId, weekNumber, startWeek, updateWeekCache]);

  // Batting slots = starting_players - 1 (one slot is pitcher)
  const battingSlotsCount = Math.max(0, (league?.starting_players ?? 8) - 1);

  const handleSetRandomLineup = useCallback(async () => {
    setSetRandomLineupLoading(true);
    try {
      const result = await setRandomLineupForMemberAction(
        leagueId,
        userId,
        weekNumber,
        league?.starting_players ?? 8
      );
      if (result.error || !result.data) {
        console.error("Set random lineup failed:", result.error);
        return;
      }
      const refreshed = await getEnrichedRosterForWeekAction(leagueId, userId, weekNumber);
      if (refreshed.data) {
        updateWeekCache(weekNumber, refreshed.data);
      }
      router.refresh();
    } catch (err) {
      console.error("Set random lineup failed:", err);
    } finally {
      setSetRandomLineupLoading(false);
    }
  }, [leagueId, userId, weekNumber, league?.starting_players, updateWeekCache, router]);

  // Derive display lineupState when not in edit mode - use localRoster instead of roster prop
  const displayLineupState = useMemo((): LineupState | null => {
    if (editMode && lineupState) {
      return lineupState;
    }
    // When not in edit mode, convert localRoster to LineupState format for display
    const pitchers = localRoster
      .filter((r) => r.slot_role === "Pitcher" && r.player !== null)
      .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

    const activePlayers = localRoster
      .filter((r) => r.slot_role === "Active" && r.player !== null)
      .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

    const benchPlayers = localRoster
      .filter((r) => r.slot_role === "Bench" && r.player !== null)
      .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

    const pitchingSlots: Array<{ EnrichedPlayer: EnrichedRosterPlayer | null }> = Array(1)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    if (pitchers.length > 0) {
      pitchingSlots[0] = { EnrichedPlayer: pitchers[0] };
    }

    const battingSlots: Array<{ EnrichedPlayer: EnrichedRosterPlayer | null }> = Array(battingSlotsCount)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    activePlayers.forEach((player, index) => {
      if (index < battingSlotsCount) {
        battingSlots[index] = { EnrichedPlayer: player };
      }
    });

    return {
      bench: benchPlayers,
      batting: battingSlots,
      pitching: pitchingSlots,
      limits: {
        bench: null,
        batting: battingSlotsCount,
        pitching: 1,
      },
    };
  }, [editMode, lineupState, localRoster, battingSlotsCount]);

  /** Sum of player_weekly points for players who are locked and in batting/pitching (not bench). */
  const weekTotalScore = useMemo(() => {
    if (!displayLineupState || weekNumber === undefined) return null;
    let total = 0;
    const slots = [
      ...displayLineupState.batting.map((s) => s?.EnrichedPlayer).filter(Boolean),
      ...displayLineupState.pitching.map((s) => s?.EnrichedPlayer).filter(Boolean),
    ] as EnrichedRosterPlayer[];
    for (const rp of slots) {
      if (!rp?.player?.id || !isLockedForWeek(rp, weekNumber)) continue;
      const pw = playerWeeklyByPlayerId[rp.player.id];
      if (!pw) continue;
      const pts =
        (pw.hitter_score ?? 0) + (pw.pitching_score ?? 0) + (pw.fielder_points ?? 0);
      total += pts;
    }
    return Math.round(total);
  }, [displayLineupState, weekNumber, playerWeeklyByPlayerId]);

  return (
    <>
      <div className="p-6 bg-base-200/50 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <WeekRange week={weekNumber} setWeek={setWeekNumber} minWeek={startWeek} />
            {weekNumber !== undefined && (
              <div className="pl-4 flex items-center gap-2" aria-label={`Week ${weekNumber} total score: ${weekTotalScore ?? "—"} points`}>
                <span className="text-sm text-base-content/80 whitespace-nowrap">Week&apos;s Total Score:</span>
                <span className="badge badge-lg badge-primary gap-1">
                  {playerWeeklyLoading ? (
                    <span className="loading loading-dots loading-xs" aria-hidden />
                  ) : (
                    <span className="font-semibold tabular-nums">
                      {weekTotalScore != null ? `${weekTotalScore} pts` : "—"}
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isTradeStateControlled && (
              <>
                <ButtonDefault
                  variant="accent"
                  size="md"
                  onClick={() => setTradesModalOpen(true)}
                  className="relative"
                >
                  <FileText className="h-5 w-5" />
                  Pending Trades
                  {incomingPendingCount > 0 && (
                    <span
                      className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-success border-2 border-base-200"
                      aria-label={`${incomingPendingCount} pending trade offer${incomingPendingCount !== 1 ? "s" : ""}`}
                    />
                  )}
                </ButtonDefault>
                <ButtonDefault
                  variant="secondary"
                  size="md"
                  onClick={() => setProposeTradeOpen(true)}
                >
                  <ArrowLeftRight className="h-5 w-5" />
                  Propose Trade
                </ButtonDefault>
              </>
            )}
            {isOwnTeam && (
              <>
                {weekNumber > startWeek && (
                  <ButtonDefault
                    variant="secondary"
                    size="md"
                    onClick={handleCopyLastWeek}
                    disabled={copyLastWeekLoading}
                  >
                    {copyLastWeekLoading ? (
                      <span className="loading loading-spinner loading-sm" />
                    ) : (
                      <Copy className="h-5 w-5" />
                    )}
                    Copy last week
                  </ButtonDefault>
                )}
                <ButtonDefault
                  onClick={handleSave}
                  variant="secondary"
                  className={!editMode ? "hidden" : ""}
                >
                  <Save className="h-5 w-5" />
                  Save
                </ButtonDefault>
                <ButtonDefault onClick={editMode ? exitEditMode : enterEditMode}>
                  {editMode ? <X className="h-5 w-5" /> : <SquarePen className="h-5 w-5" />}
                  {editMode ? "Cancel" : "Edit Lineup"}
                </ButtonDefault>
              </>
            )}
            {isCommissioner && !isOwnTeam && (
              <ButtonDefault
                variant="secondary"
                size="md"
                onClick={handleSetRandomLineup}
                disabled={setRandomLineupLoading}
              >
                {setRandomLineupLoading ? (
                  <span className="loading loading-spinner loading-sm" />
                ) : (
                  <Shuffle className="h-5 w-5" />
                )}
                Set Random Lineup
              </ButtonDefault>
            )}
          </div>
        </div>

        <div className="divider w-full my-2 mx-0"></div>

        <div className="roster-players">
          {isInitialLoad ? (
            <div className="flex justify-center items-center py-8">
              <span className="loading loading-spinner loading-lg"></span>
            </div>
          ) : displayLineupState ? (
            <SetLineUp
              lineupState={displayLineupState}
              editMode={editMode && isOwnTeam}
              onLineupChange={updateLineupState}
              weekNumber={weekNumber}
              playerWeeklyByPlayerId={playerWeeklyByPlayerId}
              playerWeeklyLoading={playerWeeklyLoading}
            />
          ) : null}
        </div>
      </div>

      <ConfirmationModal
        isOpen={showSaveModal}
        onClose={handleCancelSave}
        onConfirm={handleConfirmSave}
        title="Save Roster Changes"
        description="Are you sure you want to save these roster changes? This will update your lineup."
        confirmText="Save"
        cancelText="Cancel"
        variant="primary"
        isDismissible={true}
      />

      <ProposeTradeModal
        isOpen={proposeTradeOpen}
        onClose={() => setProposeTradeOpen(false)}
        leagueId={leagueId}
        weekNumber={weekNumber}
        yourRoster={yourRosterForTrade}
        otherTeams={otherTeams}
        yourTeamIcon={leagueMember.team_icon ?? null}
        initialSelectedTeamId={otherTeamId}
        otherTeamName={otherTeamName}
      />

      <TradesModal
        isOpen={tradesModalOpen}
        onClose={
          isTradeStateControlled && onCloseTradesModal
            ? onCloseTradesModal
            : () => {
                setTradesModalOpen(false);
                if (isOwnTeam && leagueId) {
                  getPendingTradesEnrichedForUserAction(leagueId).then((result) => {
                    if (result.data) setPendingTradesList(result.data);
                  });
                }
              }
        }
        pendingTrades={pendingTradesList}
        onTradeDenied={
          isOwnTeam && leagueId
            ? () => {
                getPendingTradesEnrichedForUserAction(leagueId).then((result) => {
                  if (result.data) setPendingTradesList(result.data);
                });
              }
            : undefined
        }
        onTradeRetracted={
          isOwnTeam && leagueId
            ? () => {
                getPendingTradesEnrichedForUserAction(leagueId).then((result) => {
                  if (result.data) setPendingTradesList(result.data);
                });
              }
            : undefined
        }
        onTradeAccepted={
          isOwnTeam && leagueId
            ? () => {
                getPendingTradesEnrichedForUserAction(leagueId).then((result) => {
                  if (result.data) setPendingTradesList(result.data);
                });
              }
            : undefined
        }
      />
    </>
  );
};

export default RosterCard;