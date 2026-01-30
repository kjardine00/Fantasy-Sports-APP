"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRosterCard } from "./UseRosterCard";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { LineupState } from "./types";
import WeekRange from "./WeekRange";
import SetLineUp from "./SetLineUp";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import ProposeTradeModal from "@/app/components/ProposeTradeModal/ProposeTradeModal";
import TradesModal, { type PendingTradeRow } from "@/app/components/TradesModal";
import { ArrowLeftRight, Save, X, SquarePen, FileText, Copy } from "lucide-react";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import {
  getAllEnrichedRostersByWeekAction,
  copyLastWeekRosterAction,
  getEnrichedRosterForWeekAction,
} from "@/lib/server_actions/roster_actions";
import { getPendingTradesEnrichedForUserAction } from "@/lib/server_actions/trade_actions";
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
  const { allMembers, leagueMember } = useLeague();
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

  const [weekNumber, setWeekNumber] = useState(week);
  const [copyLastWeekLoading, setCopyLastWeekLoading] = useState(false);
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

  // Load all rosters upfront on mount
  useEffect(() => {
    setIsLoading(true);
    const currentWeek = initialWeekRef.current;
    const currentRoster = initialRosterRef.current;
    
    getAllEnrichedRostersByWeekAction(leagueId, userId, 20)
      .then((result) => {
        if (result.data) {
          const weekMap = new Map<number, EnrichedRosterPlayer[]>();
          result.data.forEach((weekRoster, index) => {
            if (weekRoster) {
              weekMap.set(index, weekRoster);
            }
          });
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
    onSaveSuccess: (savedRoster) => {
      // Update cache with saved roster
      updateWeekCache(weekNumber, savedRoster);
    },
  });

  const handleCopyLastWeek = useCallback(async () => {
    if (weekNumber <= 1) return;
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
  }, [leagueId, userId, weekNumber, updateWeekCache]);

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

    const battingSlots: Array<{ EnrichedPlayer: EnrichedRosterPlayer | null }> = Array(6)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    activePlayers.forEach((player, index) => {
      if (index < 6) {
        battingSlots[index] = { EnrichedPlayer: player };
      }
    });

    return {
      bench: benchPlayers,
      batting: battingSlots,
      pitching: pitchingSlots,
      limits: {
        bench: null,
        batting: 6,
        pitching: 1,
      },
    };
  }, [editMode, lineupState, localRoster]);

  return (
    <>
      <div className="p-6 bg-base-200/50 rounded-xl">
        <div className="flex items-center justify-between">
          <WeekRange week={weekNumber} setWeek={setWeekNumber} />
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
                {weekNumber > 1 && (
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