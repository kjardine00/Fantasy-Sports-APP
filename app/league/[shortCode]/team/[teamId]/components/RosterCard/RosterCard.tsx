"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { useRosterCard } from "./UseRosterCard";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { LineupState } from "./types";
import WeekRange from "./WeekRange";
import SetLineUp from "./SetLineUp";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { Save, X, SquarePen } from "lucide-react";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";
import { getAllEnrichedRostersByWeekAction } from "@/lib/server_actions/roster_actions";

interface RosterCardProps {
  week: number;
  roster: EnrichedRosterPlayer[];
  leagueId: string;
  userId: string;
  isOwnTeam?: boolean;
}

const RosterCard = ({ week, roster, leagueId, userId, isOwnTeam = true }: RosterCardProps) => {
  const [weekNumber, setWeekNumber] = useState(week);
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

  // Get current week's roster from cache
  const localRoster = useMemo(() => {
    const cached = rostersByWeekRef.current.get(weekNumber);
    if (cached) {
      return cached;
    }
    // Fallback to prop roster if cache doesn't have this week yet
    return weekNumber === week ? roster : [];
  }, [weekNumber, roster, week, cacheVersion]); // cacheVersion triggers update when cache changes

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
          {isOwnTeam && (
            <div className="flex items-center gap-2">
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
                {editMode ? "Cancel" : "Edit"}
              </ButtonDefault>
            </div>
          )}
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
    </>
  );
};

export default RosterCard;