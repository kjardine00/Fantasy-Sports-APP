"use client";

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Slot, OverTarget } from '../types';
import DroppableSlot from './DroppableSlot';

interface PitchingZoneProps {
  slots: Slot[];
  maxSlots: number;
  overTarget?: OverTarget | null;
}

const PitchingZone = ({ slots, maxSlots, overTarget }: PitchingZoneProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'zone-pitching',
  });

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold mb-4">
        Pitching ({slots.filter(s => s?.EnrichedPlayer !== null).length} / {maxSlots})
      </h3>
      <div
        ref={setNodeRef}
        className={`
          p-4 rounded-lg border-2
          transition-colors duration-200
          ${isOver ? 'border-primary bg-primary/10' : 'border-base-300 bg-base-200'}
        `}
      >
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-base-300">
              <th className="p-2 text-center"></th>
              <th className="p-2 text-center">Name</th>
              <th className="p-2 text-center">Team</th>
              <th className="p-2 text-center">Batting</th>
              <th className="p-2 text-center">Pitching</th>
              <th className="p-2 text-center">Chemistry</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((slot, index) => (
              <DroppableSlot
                key={`pitching-slot-${index}`}
                id={`slot-pitching-${index}`}
                player={slot?.EnrichedPlayer || null}
                slotIndex={index}
                isOnBench={false}
                overTarget={overTarget}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PitchingZone;