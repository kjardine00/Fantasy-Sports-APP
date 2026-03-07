"use client"

import React, { useState, useEffect, useId } from 'react';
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
import { EnrichedRosterPlayer } from '@/lib/types/player_types';
import { PlayerWeekly } from '@/lib/types';
import { LineupState, ZoneLimits, Slot, PlayerPosition, ZoneType, OverTarget } from './types';
import BattingZone from './Drag&DropLineUp/BattingZone';
import PitchingZone from './Drag&DropLineUp/PitchingZone';
import { getPlayerIcon } from '@/lib/constants/assets';
import BenchZone, { isLockedForWeek } from './Drag&DropLineUp/BenchZone';
import Instructions from './Drag&DropLineUp/Instructions';

interface SetLineUpProps {
  lineupState: LineupState | null;
  editMode: boolean;
  onLineupChange: (lineupState: LineupState) => void;
  /** Selected week (from week selector); used to show player_weekly stats */
  weekNumber?: number;
  /** player_weekly rows keyed by player_id for the selected week */
  playerWeeklyByPlayerId?: Record<string, PlayerWeekly>;
  /** True while player_weekly for the current week is loading */
  playerWeeklyLoading?: boolean;
}

const SetLineUp = ({ lineupState, editMode, onLineupChange, weekNumber, playerWeeklyByPlayerId = {}, playerWeeklyLoading = false }: SetLineUpProps) => {
  if (!lineupState) return null;

  const dndContextId = useId();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findPlayerPosition = (playerId: string): PlayerPosition | null => {
    const benchIndex = lineupState.bench.findIndex(rp => rp.player?.id === playerId);
    if (benchIndex !== -1) {
      return { zone: 'bench', slotIndex: benchIndex };
    }

    const battingIndex = lineupState.batting.findIndex(
      slot => slot?.EnrichedPlayer?.player?.id === playerId
    );
    if (battingIndex !== -1) {
      return { zone: 'batting', slotIndex: battingIndex };
    }

    const pitchingIndex = lineupState.pitching.findIndex(
      slot => slot?.EnrichedPlayer?.player?.id === playerId
    );
    if (pitchingIndex !== -1) {
      return { zone: 'pitching', slotIndex: pitchingIndex };
    }

    return null;
  };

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

  const movePlayer = (
    playerId: string,
    targetZone: ZoneType,
    targetSlotIndex: number
  ) => {
    const player = getPlayer(playerId);
    if (!player) return;

    const currentPosition = findPlayerPosition(playerId);
    if (!currentPosition) return;

    const newState: LineupState = { ...lineupState };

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

        onLineupChange(newState);
  };

  const swapPlayers = (player1Id: string, player2Id: string) => {
    const player1 = getPlayer(player1Id);
    const player2 = getPlayer(player2Id);
    if (!player1 || !player2) return;

    const pos1 = findPlayerPosition(player1Id);
    const pos2 = findPlayerPosition(player2Id);
    if (!pos1 || !pos2) return;

    const newState: LineupState = { ...lineupState };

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

    onLineupChange(newState);
  };

  const [activePlayer, setActivePlayer] = useState<EnrichedRosterPlayer | null>(null);
  const [overTarget, setOverTarget] = useState<OverTarget | null>(null);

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
    return { type: 'player' };
  };

  const getPlayerInSlot = (zone: ZoneType, slotIndex: number): EnrichedRosterPlayer | null => {
    if (zone === 'bench') {
      return lineupState.bench[slotIndex] || null;
    } else if (zone === 'batting') {
      return lineupState.batting[slotIndex]?.EnrichedPlayer || null;
    } else {
      return lineupState.pitching[slotIndex]?.EnrichedPlayer || null;
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const parsed = parseDragId(active.id.toString());
    
    if (parsed.type === 'player' && parsed.playerId) {
      const rosterPlayer = getPlayer(parsed.playerId);
      const locked = rosterPlayer && isLockedForWeek(rosterPlayer, weekNumber);

      if (!editMode || locked) {
        return;
      }
      setActivePlayer(rosterPlayer);
    }
    setOverTarget(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setOverTarget(null);
      return;
    }

    const activeParsed = parseDragId(active.id.toString());
    const overParsed = parseDragId(over.id.toString());

    if (activeParsed.type !== 'player' || !activeParsed.playerId) {
      setOverTarget(null);
      return;
    }

    if (overParsed.type === 'slot' && overParsed.zone && overParsed.slotIndex !== undefined) {
      const playerInSlot = getPlayerInSlot(overParsed.zone, overParsed.slotIndex);
      setOverTarget({
        zone: overParsed.zone,
        slotIndex: overParsed.slotIndex,
        willSwap: playerInSlot !== null,
      });
    } else if (overParsed.type === 'zone' && overParsed.zone === 'bench') {
      setOverTarget({
        zone: 'bench',
        willSwap: false,
      });
    } else if (overParsed.type === 'player' && overParsed.playerId) {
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
    
    setActivePlayer(null);
    setOverTarget(null);

    if (!over) return;

    const activeParsed = parseDragId(active.id.toString());
    const overParsed = parseDragId(over.id.toString());

    if (activeParsed.type !== 'player' || !activeParsed.playerId) {
      return;
    }

    const draggedPlayerId = activeParsed.playerId;
    const currentPosition = findPlayerPosition(draggedPlayerId);

    if (overParsed.type === 'slot' && overParsed.zone && overParsed.slotIndex !== undefined) {
      const targetZone = overParsed.zone;
      const targetSlotIndex = overParsed.slotIndex;

      if (
        currentPosition &&
        currentPosition.zone === targetZone &&
        currentPosition.slotIndex === targetSlotIndex
      ) {
        return;
      }

      const playerInSlot = getPlayerInSlot(targetZone, targetSlotIndex);

      if (playerInSlot && playerInSlot.player) {
        swapPlayers(draggedPlayerId, playerInSlot.player.id);
      } else {
        movePlayer(draggedPlayerId, targetZone, targetSlotIndex);
      }
    } else if (overParsed.type === 'zone' && overParsed.zone === 'bench') {
      if (currentPosition && currentPosition.zone === 'bench') {
        return;
      }
      movePlayer(draggedPlayerId, 'bench', 0);
    } else if (overParsed.type === 'player' && overParsed.playerId) {
      if (draggedPlayerId === overParsed.playerId) {
        return;
      }

      const targetPosition = findPlayerPosition(overParsed.playerId);
      if (targetPosition) {
        if (targetPosition.zone === 'bench') {
          movePlayer(draggedPlayerId, 'bench', 0);
        } else {
          swapPlayers(draggedPlayerId, overParsed.playerId);
        }
      }
    }
  };

  return (
    <DndContext
      id={dndContextId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="space-y-4">
        {(weekNumber !== undefined || playerWeeklyLoading) && (
          <div className="flex items-center gap-2 text-sm text-base-content/70">
            {weekNumber !== undefined && (
              <span aria-label={`Stats displayed are for week ${weekNumber}`}>
                Stats for Week {weekNumber}
              </span>
            )}
            {playerWeeklyLoading && (
              <span className="flex items-center gap-1" aria-live="polite">
                <span className="loading loading-spinner loading-xs" aria-hidden />
                Loading week stats…
              </span>
            )}
          </div>
        )}
        <PitchingZone 
          slots={lineupState.pitching} 
          maxSlots={lineupState.limits.pitching}
          overTarget={overTarget}
          editMode={editMode}
          weekNumber={weekNumber}
          playerWeeklyByPlayerId={playerWeeklyByPlayerId}
          playerWeeklyLoading={playerWeeklyLoading}
        />
        
        <BattingZone 
          slots={lineupState.batting} 
          maxSlots={lineupState.limits.batting}
          overTarget={overTarget}
          editMode={editMode}
          weekNumber={weekNumber}
          playerWeeklyByPlayerId={playerWeeklyByPlayerId}
          playerWeeklyLoading={playerWeeklyLoading}
        />

        <BenchZone 
          players={lineupState.bench}
          overTarget={overTarget}
          editMode={editMode}
          weekNumber={weekNumber}
          playerWeeklyByPlayerId={playerWeeklyByPlayerId}
          playerWeeklyLoading={playerWeeklyLoading}
        />
      
        <Instructions />
      </div>

      <DragOverlay>
        {activePlayer?.player ? (
          <div className="card bg-base-200 card-xl shadow-lg opacity-90">
            <div className="player-name flex flex-col items-center gap-2 p-2">
              <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                <img
                  src={activePlayer.player.character_icon || getPlayerIcon(activePlayer.player.name) || ""}
                  alt={activePlayer.player.nickname ?? activePlayer.player.name}
                  className="w-20 h-20 object-contain"
                />
              </div>
              <div className="text-lg text-center w-24">
                {activePlayer.player.nickname ?? activePlayer.player.name}
              </div>
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default SetLineUp;