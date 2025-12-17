"use client";

import React, { useState, useEffect } from "react";
import { EnrichedPlayer, EnrichedRosterPlayer } from "@/lib/types/player_types";
import { Roster } from "@/lib/types/database_types";
import WeekRange from "./WeekRange";
import SetLineUp from "./SetLineUp";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import IconDefault from "@/app/components/Default/IconDefault";
import { LineupState } from "./types";
import { updateRosterAction } from "@/lib/server_actions/roster_actions";

interface RosterCardProps {
  week: number;
  roster: EnrichedRosterPlayer[];
}

const RosterCard = ({ week, roster }: RosterCardProps) => {
  const [weekNumber, setWeekNumber] = useState(week);
  const [editMode, setEditMode] = useState(false);
  const [pitcher, setPitcher] = useState<EnrichedRosterPlayer[]>([]);
  const [activePlayers, setActivePlayers] = useState<EnrichedRosterPlayer[]>(
    []
  );
  const [benchPlayers, setBenchPlayers] = useState<EnrichedRosterPlayer[]>([]);
  const [lineupState, setLineupState] = useState<LineupState | null>(null);

  useEffect(() => {
    const pitcher = roster
      .filter((r) => r.slot_role === "Pitcher" && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);

    const activePlayers = roster
      .filter((r) => r.slot_role === "Active" && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);

    const benchPlayers = roster
      .filter((r) => r.slot_role === "Bench" && r.player !== null)
      .sort((a, b) => a.slot_number - b.slot_number);

    setPitcher(pitcher);
    setActivePlayers(activePlayers);
    setBenchPlayers(benchPlayers);
  }, [roster]);

  const handleLineupChange = (newLineupState: LineupState) => {
    setLineupState(newLineupState);
  };

  const convertLineupToRosterUpdates = (
    lineupState: LineupState,
    originalRoster: EnrichedRosterPlayer[]
  ): Array<{ id: string; player_id: string | null; slot_role: string; slot_number: number | null }> => {
    const updates: Array<{ id: string; player_id: string | null; slot_role: string; slot_number: number | null }> = [];
    
    // Create a map of roster entries by player_id for quick lookup
    const rosterByPlayerId = new Map<string, EnrichedRosterPlayer>();
    originalRoster.forEach(r => {
      if (r.player?.id) {
        rosterByPlayerId.set(r.player.id, r);
      }
    });

    // Process all players in pitching slots
    lineupState.pitching.forEach((slot, index) => {
      if (slot.EnrichedPlayer?.player?.id) {
        const rosterEntry = rosterByPlayerId.get(slot.EnrichedPlayer.player.id);
        if (rosterEntry) {
          updates.push({
            id: rosterEntry.id,
            player_id: slot.EnrichedPlayer.player.id,
            slot_role: 'Pitcher',
            slot_number: index,
          });
        }
      }
    });

    // Process all players in active/batting slots
    lineupState.batting.forEach((slot, index) => {
      if (slot.EnrichedPlayer?.player?.id) {
        const rosterEntry = rosterByPlayerId.get(slot.EnrichedPlayer.player.id);
        if (rosterEntry) {
          updates.push({
            id: rosterEntry.id,
            player_id: slot.EnrichedPlayer.player.id,
            slot_role: 'Active',
            slot_number: index,
          });
        }
      }
    });

    // Process all players on bench
    lineupState.bench.forEach((rosterPlayer) => {
      if (rosterPlayer.player?.id) {
        updates.push({
          id: rosterPlayer.id,
          player_id: rosterPlayer.player.id,
          slot_role: 'Bench',
          slot_number: null,
        });
      }
    });

    return updates;
  };

  const handleSave = async () => {
    if (!lineupState) {
      console.error("No lineup changes to save");
      return;
    }

    // Convert lineup state to roster updates
    const updates = convertLineupToRosterUpdates(lineupState, roster);
    
    if (updates.length === 0) {
      console.log("No updates to save");
      setEditMode(false);
      return;
    }

    console.log("Saving roster updates:", updates);

    // Call server action
    const result = await updateRosterAction(updates);
    
    if (result.error) {
      console.error("Failed to save roster:", result.error);
      // TODO: Show error toast/alert
      return;
    }

    console.log("Roster saved successfully");
    setEditMode(false);
    // Refresh the page to show updated data
    window.location.reload();
  };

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
            <ButtonDefault onClick={() => setEditMode(!editMode)}>
              <IconDefault name={editMode ? "cancel" : "edit"} />
              {editMode ? "Cancel" : "Edit"}
            </ButtonDefault>
          </div>
        </div>

        <div className="divider w-full my-2 mx-0"></div>

        <div className="roster-players">
          <SetLineUp
            pitcher={pitcher}
            activePlayers={activePlayers}
            benchPlayers={benchPlayers}
            editMode={editMode}
            onLineupChange={handleLineupChange}
          />
        </div>
      </div>
    </div>
  );
};

export default RosterCard;
