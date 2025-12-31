"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { LineupState, ZoneLimits, Slot } from "./types";
import { updateRosterAction } from "@/lib/server_actions/roster_actions";

const ZONE_LIMITS: ZoneLimits = {
  bench: null,
  batting: 6,
  pitching: 1,
};

const rosterToLineupState = (
  roster: EnrichedRosterPlayer[],
  limits: ZoneLimits
): LineupState => {
  const pitchers = roster
    .filter((r) => r.slot_role === "Pitcher" && r.player !== null)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  const startingLineup = roster
    .filter((r) => r.slot_role === "Active" && r.player !== null)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  const benchPlayers = roster
    .filter((r) => r.slot_role === "Bench" && r.player !== null)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  const pitchingSlots: Slot[] = Array(limits.pitching)
    .fill(null)
    .map(() => ({ EnrichedPlayer: null }));
  pitchers.forEach((pitcher, index) => {
    if (index < limits.pitching) {
      pitchingSlots[index] = { EnrichedPlayer: pitcher };
    }
  });

  const battingSlots: Slot[] = Array(limits.batting)
    .fill(null)
    .map(() => ({ EnrichedPlayer: null }));
  startingLineup.forEach((player, index) => {
    if (index < limits.batting) {
      battingSlots[index] = { EnrichedPlayer: player };
    }
  });

  return {
    bench: benchPlayers,
    batting: battingSlots,
    pitching: pitchingSlots,
    limits,
  };
};

const lineupStateToRosterUpdates = (
  lineupState: LineupState,
  originalRoster: EnrichedRosterPlayer[]
): Array<{
  id: string;
  player_id: string | null;
  slot_role: string;
  slot_number: number | null;
}> => {
  const updates: Array<{
    id: string;
    player_id: string | null;
    slot_role: string;
    slot_number: number | null;
  }> = [];
  const updatedRosterIds = new Set<string>();

  // Build map of player ID to roster entry
  const rosterByPlayerId = new Map<string, EnrichedRosterPlayer>();
  originalRoster.forEach((r) => {
    if (r.player?.id) {
      rosterByPlayerId.set(r.player.id, r);
    }
  });

  // Update pitchers
  lineupState.pitching.forEach((slot, index) => {
    if (slot.EnrichedPlayer?.player?.id) {
      const rosterEntry = rosterByPlayerId.get(slot.EnrichedPlayer.player.id);
      if (rosterEntry && !updatedRosterIds.has(rosterEntry.id)) {
        updates.push({
          id: rosterEntry.id,
          player_id: rosterEntry.player_id,
          slot_role: "Pitcher",
          slot_number: index,
        });
        updatedRosterIds.add(rosterEntry.id);
      }
    }
  });

  // Update active players
  lineupState.batting.forEach((slot, index) => {
    if (slot.EnrichedPlayer?.player?.id) {
      const rosterEntry = rosterByPlayerId.get(slot.EnrichedPlayer.player.id);
      if (rosterEntry && !updatedRosterIds.has(rosterEntry.id)) {
        updates.push({
          id: rosterEntry.id,
          player_id: rosterEntry.player_id,
          slot_role: "Active",
          slot_number: index,
        });
        updatedRosterIds.add(rosterEntry.id);
      }
    }
  });

  // Update bench players
  lineupState.bench.forEach((rosterPlayer) => {
    if (rosterPlayer.player?.id) {
      const rosterEntry =
        rosterByPlayerId.get(rosterPlayer.player.id) || rosterPlayer;
      if (!updatedRosterIds.has(rosterEntry.id)) {
        updates.push({
          id: rosterEntry.id,
          player_id: rosterEntry.player_id,
          slot_role: "Bench",
          slot_number: null,
        });
        updatedRosterIds.add(rosterEntry.id);
      }
    }
  });

  return updates;
};

interface UseRosterCardReturn {
  editMode: boolean;
  lineupState: LineupState | null;
  showSaveModal: boolean;

  enterEditMode: () => void;
  exitEditMode: () => void;
  updateLineupState: (newLineupState: LineupState) => void;
  handleSave: () => void;
  handleCancelSave: () => void;
  handleConfirmSave: () => Promise<void>;
}

export const useRosterCard = ({
  roster,
  setLocalRoster,
}: {
  roster: EnrichedRosterPlayer[];
  setLocalRoster: (roster: EnrichedRosterPlayer[]) => void;
}): UseRosterCardReturn => {
  const router = useRouter();
  const [editMode, setEditMode] = useState(false);
  const [lineupState, setLineupState] = useState<LineupState | null>(null);
  const [originalRoster, setOriginalRoster] =
    useState<EnrichedRosterPlayer[]>(roster);
  const [showSaveModal, setShowSaveModal] = useState(false);

  useEffect(() => {
    setOriginalRoster(roster);
    if (!editMode) {
      setLineupState(null);
    }
  }, [roster, editMode]);

  const enterEditMode = useCallback(() => {
    const initialState = rosterToLineupState(originalRoster, ZONE_LIMITS);
    setLineupState(initialState);
    setEditMode(true);
  }, [originalRoster]);

  const exitEditMode = useCallback(() => {
    setLineupState(null);
    setEditMode(false);
    setShowSaveModal(false);
  }, []);

  const updateLineupState = useCallback((newState: LineupState) => {
    setLineupState(newState);
  }, []);

  const handleSave = useCallback(() => {
    if (!lineupState) return;
    const updates = lineupStateToRosterUpdates(lineupState, originalRoster);
    if (updates.length === 0) {
      exitEditMode();
      return;
    }
    setShowSaveModal(true);
  }, [lineupState, originalRoster, exitEditMode]);

  const handleCancelSave = useCallback(() => {
    setShowSaveModal(false);
  }, []);

  const handleConfirmSave = useCallback(async () => {
    if (!lineupState) {
      setShowSaveModal(false);
      return;
    }

    const updates = lineupStateToRosterUpdates(lineupState, originalRoster);
    if (updates.length === 0) {
      exitEditMode();
      return;
    }

    // Convert lineupState back to roster format for optimistic update
    const optimisticRoster = [...originalRoster];
    
    // Clear existing slot assignments
    optimisticRoster.forEach((r) => {
      if (r.slot_role !== "Bench") {
        r.slot_role = "Bench";
        r.slot_number = null as any; // Bench players have null slot_number
      }
    });

    // Apply new assignments from lineupState
    lineupState.pitching.forEach((slot, index) => {
      if (slot.EnrichedPlayer) {
        const rosterEntry = optimisticRoster.find(
          (r) => r.player?.id === slot.EnrichedPlayer?.player?.id
        );
        if (rosterEntry) {
          rosterEntry.slot_role = "Pitcher";
          rosterEntry.slot_number = index;
        }
      }
    });

    lineupState.batting.forEach((slot, index) => {
      if (slot.EnrichedPlayer) {
        const rosterEntry = optimisticRoster.find(
          (r) => r.player?.id === slot.EnrichedPlayer?.player?.id
        );
        if (rosterEntry) {
          rosterEntry.slot_role = "Active";
          rosterEntry.slot_number = index;
        }
      }
    });

    // Store previous state for rollback
    const previousRoster = originalRoster;

    // Optimistically update local roster BEFORE exiting edit mode (like settings does)
    setLocalRoster(optimisticRoster);
    setOriginalRoster(optimisticRoster);
    
    // Close modal and exit edit mode - UI will now show optimistic update
    setShowSaveModal(false);
    setLineupState(null);
    setEditMode(false);

    // Save to server
    const result = await updateRosterAction(updates);

    if (result.error) {
      console.error("Failed to save roster:", result.error);
      // Revert optimistic update on error
      setLocalRoster(previousRoster);
      setOriginalRoster(previousRoster);
      return;
    }

    // Refresh server data - useEffect in RosterCard will sync localRoster when roster prop updates
    router.refresh();
  }, [lineupState, originalRoster, exitEditMode, router, setLocalRoster]);

  return {
    editMode,
    lineupState,
    showSaveModal,
    enterEditMode,
    exitEditMode,
    updateLineupState,
    handleSave,
    handleCancelSave,
    handleConfirmSave,
  };
};
