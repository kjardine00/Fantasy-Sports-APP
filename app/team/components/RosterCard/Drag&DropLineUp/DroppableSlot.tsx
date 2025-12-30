"use client";

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { EnrichedRosterPlayer } from '@/lib/types/player_types';
import { OverTarget } from '../types';
import PlayerRow from './PlayerRow';
import PlayerCard from './PlayerCard';

interface DroppableSlotProps {
  id: string;
  player: EnrichedRosterPlayer | null;
  slotIndex: number;
  isOnBench: boolean;
  overTarget?: OverTarget | null;
  editMode: boolean;
}

const DroppableSlot = ({ id, player, slotIndex, isOnBench, overTarget, editMode }: DroppableSlotProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  // Check if this slot is the current drag target
  const isTarget = overTarget && 
    overTarget.zone === (isOnBench ? 'bench' : (id.includes('batting') ? 'batting' : 'pitching')) &&
    overTarget.slotIndex === slotIndex;

  const willSwap = isTarget && overTarget.willSwap;
  const isLocked = player?.locked === true;

  if (isOnBench) {
    // For bench, use card layout
    return (
      <div
        ref={setNodeRef}
        className={`
          min-h-[100px] border-2 border-dashed rounded-lg p-2
          transition-all duration-200 ease-in-out
          ${isOver || isTarget ? 'border-primary bg-primary/10 scale-105' : 'border-base-300 bg-base-100'}
          ${player ? 'border-solid' : ''}
          ${willSwap ? 'ring-2 ring-warning' : ''}
        `}
      >
        {player && player.player ? (
          <PlayerCard 
            player={player.player} 
            isLocked={isLocked}
            editMode={editMode}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-base-content/40 text-sm">
            Empty Slot {slotIndex + 1}
          </div>
        )}
      </div>
    );
  } else {
    // For batting/pitching, use table row
    const zoneType = id.includes('batting') ? 'batting' : 'pitching';
    const isTarget = overTarget && 
      overTarget.zone === zoneType &&
      overTarget.slotIndex === slotIndex;

    // Combine droppable ref with a wrapper to ensure both refs work
    return (
      <tr
        ref={setNodeRef}
        className={`
          border-b border-base-300
          transition-all duration-200
          ${isOver || isTarget ? 'bg-primary/10' : ''}
          ${player ? 'bg-base-200 hover:bg-base-300' : 'border-dashed'}
          ${willSwap ? 'ring-2 ring-warning ring-inset' : ''}
        `}
      >
        {player && player.player ? (
          <PlayerRow 
            player={player.player}
            isLocked={isLocked}
            editMode={editMode}
          />
        ) : (
          <td colSpan={6} className="p-2 text-center text-base-content/40 text-sm">
            {isTarget && willSwap ? (
              <span className="text-warning font-semibold">Will swap</span>
            ) : isTarget ? (
              <span className="text-primary font-semibold">Drop here</span>
            ) : (
              `Empty Slot ${slotIndex + 1}`
            )}
          </td>
        )}
      </tr>
    );
  }
};

export default DroppableSlot;