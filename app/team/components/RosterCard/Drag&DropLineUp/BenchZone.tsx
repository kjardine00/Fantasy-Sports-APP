"use client";

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { OverTarget } from '../types';
import { EnrichedRosterPlayer } from '@/lib/types/player_types';
import PlayerCard from './PlayerCard';

interface BenchZoneProps {
  players: EnrichedRosterPlayer[];
  overTarget?: OverTarget | null;
  editMode: boolean;
}

const BenchZone = ({ players, overTarget, editMode }: BenchZoneProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'zone-bench',
  });

  const isTarget = overTarget?.zone === 'bench';

  return (
    <div className="w-full">
      <h3 className="text-base font-semibold mb-2">Bench</h3>
      <div
        ref={setNodeRef}
        className={`
          min-h-[150px] p-2 rounded-lg border-2
          transition-colors duration-200
          ${isOver || isTarget ? 'border-primary bg-primary/10' : 'border-base-300 bg-base-200'}
        `}
      >
        {players.length === 0 ? (
          <div className="text-center text-base-content/40 py-8">
            {isTarget ? (
              <span className="text-primary font-semibold">Drop here to move to bench</span>
            ) : (
              'No players on bench'
            )}
          </div>
        ) : (
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
            {players.map((rosterPlayer) => (
              rosterPlayer.player && (
                <PlayerCard
                  key={rosterPlayer.player.id}
                  player={rosterPlayer.player}
                  isLocked={rosterPlayer.locked === true}
                  editMode={editMode}
                />
              )
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BenchZone;