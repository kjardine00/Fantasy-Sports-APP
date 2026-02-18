"use client";

import React from 'react';
import { PlayerWeekly } from '@/lib/types';
import { BATTING_STAT_COLUMNS } from '../lineup_columns';
import { Slot, OverTarget } from '../types';
import DroppableSlot from './DroppableSlot';

interface BattingZoneProps {
  slots: Slot[];
  maxSlots: number;
  overTarget?: OverTarget | null;
  editMode: boolean;
  /** Selected week; used to decide if player is locked (only when locked_for_week === weekNumber). */
  weekNumber?: number;
  /** player_weekly for the selected week, keyed by player_id */
  playerWeeklyByPlayerId?: Record<string, PlayerWeekly>;
  playerWeeklyLoading?: boolean;
}

const BattingZone = ({ slots, maxSlots, overTarget, editMode, weekNumber, playerWeeklyByPlayerId = {}, playerWeeklyLoading = false }: BattingZoneProps) => {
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
              <th scope="col" className="p-1 text-center text-xs" aria-label="Player avatar" />
              <th scope="col" className="p-1 text-center text-xs">Name</th>
              {BATTING_STAT_COLUMNS.map((col) => (
                <th key={String(col.key)} scope="col" className="p-1 text-center text-xs">
                  {col.tooltip ? (
                    <span className="tooltip tooltip-top before:max-w-xs" data-tip={col.tooltip}>
                      {col.label}
                    </span>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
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
                weekNumber={weekNumber}
                statColumns={BATTING_STAT_COLUMNS}
                totalColumnCount={2 + BATTING_STAT_COLUMNS.length}
                totalPointsMode="batting"
                playerWeekly={
                  slot?.EnrichedPlayer?.player?.id
                    ? playerWeeklyByPlayerId[slot.EnrichedPlayer.player.id] ?? null
                    : null
                }
                playerWeeklyLoading={playerWeeklyLoading}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BattingZone;