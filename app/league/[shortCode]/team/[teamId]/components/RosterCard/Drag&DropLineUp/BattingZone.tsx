"use client";

import React from 'react';
import { Slot, OverTarget } from '../types';
import DroppableSlot from './DroppableSlot';

interface BattingZoneProps {
  slots: Slot[];
  maxSlots: number;
  overTarget?: OverTarget | null;
  editMode: boolean;
}

const BattingZone = ({ slots, maxSlots, overTarget, editMode }: BattingZoneProps) => {
  return (
    <div className="w-full">
      <h3 className="text-base font-semibold mb-2">
        Batting Lineup ({slots.filter(s => s?.EnrichedPlayer !== null).length} / {maxSlots})
      </h3>
      <div
        className="p-2 rounded-lg border-2 border-base-300 bg-base-200"
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-base-300">
              <th className="p-1 text-center text-xs"></th>
              <th className="p-1 text-center text-xs">Name</th>
              <th className="p-1 text-center text-xs">Team</th>
              <th className="p-1 text-center text-xs">Batting</th>
              <th className="p-1 text-center text-xs">Pitching</th>
              <th className="p-1 text-center text-xs">Chemistry</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((slot, index) => (
              <DroppableSlot
                key={`batting-slot-${index}`}
                id={`slot-batting-${index}`}
                player={slot?.EnrichedPlayer || null}
                slotIndex={index}
                isOnBench={false}
                overTarget={overTarget}
                editMode={editMode}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BattingZone;