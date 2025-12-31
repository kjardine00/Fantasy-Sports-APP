"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRosterCard } from "./UseRosterCard";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { LineupState } from "./types";
import WeekRange from "./WeekRange";
import SetLineUp from "./SetLineUp";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import IconDefault from "@/app/components/Default/IconDefault";
import ConfirmationModal from "@/app/components/ConfirmationModal/ConfirmationModal";

interface RosterCardProps {
  week: number;
  roster: EnrichedRosterPlayer[];
}

const RosterCard = ({ week, roster }: RosterCardProps) => {
  const [weekNumber, setWeekNumber] = useState(week);
  // Maintain local copy of roster (like settings does with originalSettings)
  const [localRoster, setLocalRoster] = useState<EnrichedRosterPlayer[]>(roster);

  // Sync local roster when prop changes (from server refresh)
  useEffect(() => {
    setLocalRoster(roster);
  }, [roster]);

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
  } = useRosterCard({ roster: localRoster, setLocalRoster });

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
    <div className="card bg-base-200 card-xl shadow-sm">
      <div className="card-body">
        <div className="flex items-center justify-between">
          <WeekRange week={weekNumber} setWeek={setWeekNumber} />
          <div className="flex items-center gap-2">
            <ButtonDefault
              onClick={handleSave}
              variant="secondary"
              className={!editMode ? "hidden" : ""}
            >
              <IconDefault name="save" />
              Save
            </ButtonDefault>
            <ButtonDefault onClick={editMode ? exitEditMode : enterEditMode}>
              <IconDefault name={editMode ? "cancel" : "edit"} />
              {editMode ? "Cancel" : "Edit"}
            </ButtonDefault>
          </div>
        </div>

        <div className="divider w-full my-2 mx-0"></div>

        <div className="roster-players">
          {displayLineupState && (
            <SetLineUp
              lineupState={displayLineupState}
              editMode={editMode}
              onLineupChange={updateLineupState}
            />
          )}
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
    </div>
  );
};

export default RosterCard;