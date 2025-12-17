"use client"

import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  DragStartEvent, 
  DragOverEvent, 
  DragEndEvent, 
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { EnrichedPlayer, EnrichedRosterPlayer } from '@/lib/types/player_types';
import { LineupState, ZoneLimits, Slot, PlayerPosition, ZoneType, OverTarget } from './types';
import BenchZone from './Drag&DropLineUp/BenchZone';
import BattingZone from './Drag&DropLineUp/BattingZone';
import PitchingZone from './Drag&DropLineUp/PitchingZone';
import { getPlayerIcon } from '@/lib/assets';
import Instructions from './Drag&DropLineUp/Instructions';

interface SetLineUpProps {
  pitcher: EnrichedRosterPlayer[];
  activePlayers: EnrichedRosterPlayer[];
  benchPlayers: EnrichedRosterPlayer[];
  editMode: boolean;
  onLineupChange: (lineupState: LineupState) => void;
}

const SetLineUp = ({ pitcher, activePlayers, benchPlayers, editMode, onLineupChange }: SetLineUpProps) => {
  // Zone limits configuration (adjustable)
  const [limits] = useState<ZoneLimits>({
    bench: null,
    batting: 7, // Max batting slots
    pitching: 2, // Max pitching slots
  });

  // Initialize lineup state from props
  const [lineupState, setLineupState] = useState<LineupState>(() => {
    const pitchingSlots: Slot[] = Array(limits.pitching)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    if (pitcher && pitcher.length > 0) {
      pitchingSlots[0] = { EnrichedPlayer: pitcher[0] };
    }

    // Convert activePlayers to batting slot array
    const battingSlots: Slot[] = Array(limits.batting)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    activePlayers.forEach((rosterPlayer, index) => {
      if (index < limits.batting) {
        battingSlots[index] = { EnrichedPlayer: rosterPlayer };
      }
    });

    return {
      bench: benchPlayers,
      batting: battingSlots,
      pitching: pitchingSlots,
      limits,
    };
  });

  useEffect(() => {
    if (onLineupChange) {
      onLineupChange(lineupState);
    }
  }, [lineupState, onLineupChange]);

  // Update state when props change (important for when data loads asynchronously)
  useEffect(() => {
    // Only update if we have data (prevents clearing user's manual changes unnecessarily)
    // But always update if props change to sync with parent
    const pitchingSlots: Slot[] = Array(limits.pitching)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    if (pitcher && pitcher.length > 0) {
      pitchingSlots[0] = { EnrichedPlayer: pitcher[0] };
    }

    const battingSlots: Slot[] = Array(limits.batting)
      .fill(null)
      .map(() => ({ EnrichedPlayer: null }));
    activePlayers.forEach((rosterPlayer, index) => {
      if (index < limits.batting) {
        battingSlots[index] = { EnrichedPlayer: rosterPlayer };
      }
    });

    setLineupState(prev => {
      // Only update if props have changed meaningfully
      // This preserves user's drag-and-drop changes
      return {
        bench: benchPlayers,
        batting: battingSlots,
        pitching: pitchingSlots,
        limits,
      };
    });
  }, [pitcher, activePlayers, benchPlayers, limits]);

  // Configure sensors for better touch and keyboard support
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px of movement before activating drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Helper: Find where a player currently is
  const findPlayerPosition = (playerId: string): PlayerPosition | null => {
    // Check bench - now comparing rosterPlayer.player?.id
    const benchIndex = lineupState.bench.findIndex(rp => rp.player?.id === playerId);
    if (benchIndex !== -1) {
      return { zone: 'bench', slotIndex: benchIndex };
    }

    // Check batting slots
    const battingIndex = lineupState.batting.findIndex(
      slot => slot?.EnrichedPlayer?.player?.id === playerId
    );
    if (battingIndex !== -1) {
      return { zone: 'batting', slotIndex: battingIndex };
    }

    // Check pitching slots
    const pitchingIndex = lineupState.pitching.findIndex(
      slot => slot?.EnrichedPlayer?.player?.id === playerId
    );
    if (pitchingIndex !== -1) {
      return { zone: 'pitching', slotIndex: pitchingIndex };
    }

    return null;
  };

  // Helper: Get player from any zone
  const getPlayer = (playerId: string): EnrichedRosterPlayer | null => {
    const position = findPlayerPosition(playerId);
    if (!position) return null;

    if (position.zone === 'bench') {
      return lineupState.bench[position.slotIndex] || null;
    } else if (position.zone === 'batting') {
      return lineupState.batting[position.slotIndex]?.EnrichedPlayer || null;
    } else {
      return lineupState.pitching[position.slotIndex]?.EnrichedPlayer || null;
    }
  };

  // Helper: Move player to a new position
  const movePlayer = (
    playerId: string,
    targetZone: ZoneType,
    targetSlotIndex: number
  ) => {
    const player = getPlayer(playerId);
    if (!player) return;

    const currentPosition = findPlayerPosition(playerId);
    if (!currentPosition) return;

    setLineupState(prev => {
      const newState = { ...prev };

      // Remove player from current position
      if (currentPosition.zone === 'bench') {
        newState.bench = newState.bench.filter(p => p.player?.id !== playerId);
      } else if (currentPosition.zone === 'batting') {
        newState.batting = [...newState.batting];
        newState.batting[currentPosition.slotIndex] = { EnrichedPlayer: null };
      } else {
        newState.pitching = [...newState.pitching];
        newState.pitching[currentPosition.slotIndex] = { EnrichedPlayer: null };
      }

      // Add player to new position
      if (targetZone === 'bench') {
        newState.bench = [...newState.bench, player];
      } else if (targetZone === 'batting') {
        newState.batting = [...newState.batting];
        if (targetSlotIndex < newState.batting.length) {
          newState.batting[targetSlotIndex] = { EnrichedPlayer: player };
        }
      } else {
        newState.pitching = [...newState.pitching];
        if (targetSlotIndex < newState.pitching.length) {
          newState.pitching[targetSlotIndex] = { EnrichedPlayer: player };
        }
      }

      return newState;
    });
  };

  // Helper: Swap two players
  const swapPlayers = (player1Id: string, player2Id: string) => {
    const player1 = getPlayer(player1Id);
    const player2 = getPlayer(player2Id);
    if (!player1 || !player2) return;

    const pos1 = findPlayerPosition(player1Id);
    const pos2 = findPlayerPosition(player2Id);
    if (!pos1 || !pos2) return;

    setLineupState(prev => {
      const newState = { ...prev };

      // Swap in batting zone
      if (pos1.zone === 'batting' && pos2.zone === 'batting') {
        newState.batting = [...newState.batting];
        newState.batting[pos1.slotIndex] = { EnrichedPlayer: player2 };
        newState.batting[pos2.slotIndex] = { EnrichedPlayer: player1 };
      }
      // Swap in pitching zone
      else if (pos1.zone === 'pitching' && pos2.zone === 'pitching') {
        newState.pitching = [...newState.pitching];
        newState.pitching[pos1.slotIndex] = { EnrichedPlayer: player2 };
        newState.pitching[pos2.slotIndex] = { EnrichedPlayer: player1 };
      }
      // Cross-zone swap (more complex - move both)
      else {
        // Remove both from current positions
        if (pos1.zone === 'bench') {
          newState.bench = newState.bench.filter(p => p.player?.id !== player1Id);
        } else if (pos1.zone === 'batting') {
          newState.batting = [...newState.batting];
          newState.batting[pos1.slotIndex] = { EnrichedPlayer: null };
        } else {
          newState.pitching = [...newState.pitching];
          newState.pitching[pos1.slotIndex] = { EnrichedPlayer: null };
        }

        if (pos2.zone === 'bench') {
          newState.bench = newState.bench.filter(p => p.player?.id !== player2Id);
        } else if (pos2.zone === 'batting') {
          newState.batting = [...newState.batting];
          newState.batting[pos2.slotIndex] = { EnrichedPlayer: null };
        } else {
          newState.pitching = [...newState.pitching];
          newState.pitching[pos2.slotIndex] = { EnrichedPlayer: null };
        }

        // Place in new positions
        if (pos1.zone === 'bench') {
          newState.bench = [...newState.bench, player2];
        } else if (pos1.zone === 'batting') {
          newState.batting[pos1.slotIndex] = { EnrichedPlayer: player2 };
        } else {
          newState.pitching[pos1.slotIndex] = { EnrichedPlayer: player2 };
        }

        if (pos2.zone === 'bench') {
          newState.bench = [...newState.bench, player1];
        } else if (pos2.zone === 'batting') {
          newState.batting[pos2.slotIndex] = { EnrichedPlayer: player1 };
        } else {
          newState.pitching[pos2.slotIndex] = { EnrichedPlayer: player1 };
        }
      }

      return newState;
    });
  };

  // Track what's being dragged for overlay
  const [activePlayer, setActivePlayer] = useState<EnrichedRosterPlayer | null>(null);
  
  // Track what's being dragged over for visual feedback
  const [overTarget, setOverTarget] = useState<OverTarget | null>(null);

  // Helper: Parse drag ID to extract information
  const parseDragId = (id: string): { type: 'player' | 'slot' | 'zone'; zone?: ZoneType; slotIndex?: number; playerId?: string } => {
    if (id.startsWith('player-')) {
      return {
        type: 'player',
        playerId: id.replace('player-', ''),
      };
    } else if (id.startsWith('slot-batting-')) {
      return {
        type: 'slot',
        zone: 'batting',
        slotIndex: parseInt(id.replace('slot-batting-', ''), 10),
      };
    } else if (id.startsWith('slot-pitching-')) {
      return {
        type: 'slot',
        zone: 'pitching',
        slotIndex: parseInt(id.replace('slot-pitching-', ''), 10),
      };
    } else if (id === 'zone-bench') {
      return {
        type: 'zone',
        zone: 'bench',
      };
    }
    return { type: 'player' }; // fallback
  };

  // Helper: Get player in a slot
  const getPlayerInSlot = (zone: ZoneType, slotIndex: number): EnrichedRosterPlayer | null => {
    if (zone === 'bench') {
      return lineupState.bench[slotIndex] || null;
    } else if (zone === 'batting') {
      return lineupState.batting[slotIndex]?.EnrichedPlayer || null;
    } else {
      return lineupState.pitching[slotIndex]?.EnrichedPlayer || null;
    }
  };

  // Drag handlers
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const parsed = parseDragId(active.id.toString());
    
    if (parsed.type === 'player' && parsed.playerId) {
      const rosterPlayer = getPlayer(parsed.playerId);

      if (!editMode || (rosterPlayer && rosterPlayer.locked)) {
        return;
      }
      setActivePlayer(rosterPlayer);
    }
    setOverTarget(null); // Reset on new drag
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setOverTarget(null);
      return;
    }

    const activeParsed = parseDragId(active.id.toString());
    const overParsed = parseDragId(over.id.toString());

    // Only show feedback if dragging a player
    if (activeParsed.type !== 'player' || !activeParsed.playerId) {
      setOverTarget(null);
      return;
    }

    // Case 1: Over a slot
    if (overParsed.type === 'slot' && overParsed.zone && overParsed.slotIndex !== undefined) {
      const playerInSlot = getPlayerInSlot(overParsed.zone, overParsed.slotIndex);
      setOverTarget({
        zone: overParsed.zone,
        slotIndex: overParsed.slotIndex,
        willSwap: playerInSlot !== null,
      });
    }
    // Case 2: Over bench zone
    else if (overParsed.type === 'zone' && overParsed.zone === 'bench') {
      setOverTarget({
        zone: 'bench',
        willSwap: false,
      });
    }
    // Case 3: Over another player
    else if (overParsed.type === 'player' && overParsed.playerId) {
      const targetPosition = findPlayerPosition(overParsed.playerId);
      if (targetPosition) {
        setOverTarget({
          zone: targetPosition.zone,
          slotIndex: targetPosition.slotIndex,
          willSwap: targetPosition.zone !== 'bench',
        });
      }
    } else {
      setOverTarget(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    // Reset overlay and feedback
    setActivePlayer(null);
    setOverTarget(null);

    // If dropped outside or no over target, do nothing
    if (!over) return;

    const activeParsed = parseDragId(active.id.toString());
    const overParsed = parseDragId(over.id.toString());

    // Only handle if we're dragging a player
    if (activeParsed.type !== 'player' || !activeParsed.playerId) {
      return;
    }

    const draggedPlayerId = activeParsed.playerId;
    const currentPosition = findPlayerPosition(draggedPlayerId);

    // Case 1: Dropped on a slot (batting or pitching)
    if (overParsed.type === 'slot' && overParsed.zone && overParsed.slotIndex !== undefined) {
      const targetZone = overParsed.zone;
      const targetSlotIndex = overParsed.slotIndex;

      // Check if this is the same position (no-op)
      if (
        currentPosition &&
        currentPosition.zone === targetZone &&
        currentPosition.slotIndex === targetSlotIndex
      ) {
        return; // Don't do anything if dropped in same place
      }

      // Check if slot is occupied
      const playerInSlot = getPlayerInSlot(targetZone, targetSlotIndex);

      if (playerInSlot && playerInSlot.player) {
        // Swap: player in slot goes to dragged player's old position
        swapPlayers(draggedPlayerId, playerInSlot.player.id);
      } else {
        // Move: place dragged player in empty slot
        movePlayer(draggedPlayerId, targetZone, targetSlotIndex);
      }
    }
    // Case 2: Dropped on bench zone
    else if (overParsed.type === 'zone' && overParsed.zone === 'bench') {
      // Check if already on bench (no-op)
      if (currentPosition && currentPosition.zone === 'bench') {
        return;
      }
      // Move player to bench
      movePlayer(draggedPlayerId, 'bench', 0);
    }
    // Case 3: Dropped on another player
    else if (overParsed.type === 'player' && overParsed.playerId) {
      // Don't swap with self
      if (draggedPlayerId === overParsed.playerId) {
        return;
      }

      // Find where the target player is
      const targetPosition = findPlayerPosition(overParsed.playerId);
      if (targetPosition) {
        if (targetPosition.zone === 'bench') {
          // If target is on bench, move dragged player to bench
          movePlayer(draggedPlayerId, 'bench', 0);
        } else {
          // If target is in a slot, swap them
          swapPlayers(draggedPlayerId, overParsed.playerId);
        }
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-6">
        <PitchingZone 
          slots={lineupState.pitching} 
          maxSlots={limits.pitching}
          overTarget={overTarget}
          editMode={editMode}
        />
        
        <BattingZone 
          slots={lineupState.batting} 
          maxSlots={limits.batting}
          overTarget={overTarget}
          editMode={editMode}
        />

        <BenchZone 
          players={lineupState.bench}
          overTarget={overTarget}
          editMode={editMode}
        />
      
        <Instructions />
      </div>

      <DragOverlay>
        {activePlayer && activePlayer.player ? (
          <div className="card bg-base-200 card-xl shadow-lg opacity-90">
            <div className="player-name flex flex-col items-center gap-2 p-2">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center">
                <img
                  src={activePlayer.player.character_icon || getPlayerIcon(activePlayer.player.name) || ""}
                  alt={activePlayer.player.name}
                  className="w-20 h-20"
                />
              </div>
              <div className="text-lg text-center w-24">{activePlayer.player.name}</div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default SetLineUp;