"use client";

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { PlayerWeekly } from '@/lib/types';
import { EnrichedRosterPlayer } from '@/lib/types/player_types';
import { getRealTeamLogo } from '@/lib/constants/real-team-assets';
import type { LineupStatColumn } from '../lineup_columns';
import type { TotalPointsMode } from './PlayerRow';
import { OverTarget } from '../types';
import { isLockedForWeek } from './BenchZone';
import PlayerRow from './PlayerRow';
import PlayerCard from './PlayerCard';

interface DroppableSlotProps {
  id: string;
  player: EnrichedRosterPlayer | null;
  slotIndex: number;
  isOnBench: boolean;
  overTarget?: OverTarget | null;
  editMode: boolean;
  /** Selected week; used to decide if player is locked (only when locked_for_week === weekNumber). */
  weekNumber?: number;
  /** Stat columns for batting/pitching table (determines header/row column count) */
  statColumns?: LineupStatColumn[];
  /** Total columns (2 for icon/name + statColumns.length); used for empty slot colspan */
  totalColumnCount?: number;
  /** player_weekly for this slot's player (selected week) */
  playerWeekly?: PlayerWeekly | null;
  /** When true and no playerWeekly yet, stat cells show "..." */
  playerWeeklyLoading?: boolean;
  /** How to compute total_points in this zone (batting = B+F, pitching = P+F). */
  totalPointsMode?: TotalPointsMode;
}

const DroppableSlot = ({ id, player, slotIndex, isOnBench, overTarget, editMode, weekNumber, statColumns, totalColumnCount = 6, playerWeekly = null, playerWeeklyLoading = false, totalPointsMode }: DroppableSlotProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  // Check if this slot is the current drag target
  const isTarget = overTarget && 
    overTarget.zone === (isOnBench ? 'bench' : (id.includes('batting') ? 'batting' : 'pitching')) &&
    overTarget.slotIndex === slotIndex;

  const willSwap = isTarget && overTarget.willSwap;
  const isLocked = player ? isLockedForWeek(player, weekNumber) : false;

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

    const teamName = player?.player?.team_name ?? null;
    const teamLogoUrl = teamName ? getRealTeamLogo(teamName) : null;
    const hasRowTeamBg = !!teamLogoUrl;

    if (typeof window !== 'undefined' && teamName && !teamLogoUrl) {
      console.warn('[DroppableSlot] No logo for team_name:', JSON.stringify(teamName), '- check it matches a key in lib/constants/real-team-assets.ts');
    }

    return (
      <tr
        ref={setNodeRef}
        data-team-name={teamName ?? undefined}
        data-team-logo-url={teamLogoUrl ?? undefined}
        className={`
          border-b border-base-300
          transition-all duration-200
          ${isOver || isTarget ? (hasRowTeamBg ? 'ring-2 ring-primary/40' : 'bg-primary/10') : ''}
          ${player && !hasRowTeamBg ? 'bg-base-200 hover:bg-base-300' : ''}
          ${player && hasRowTeamBg ? '[&>td]:bg-transparent hover:opacity-95' : ''}
          ${!player ? 'border-dashed' : ''}
          ${willSwap ? 'ring-2 ring-warning ring-inset' : ''}
        `}
      >
        {player && player.player ? (
          <PlayerRow
            player={player.player}
            isLocked={isLocked}
            editMode={editMode}
            statColumns={statColumns}
            playerWeekly={playerWeekly}
            playerWeeklyLoading={playerWeeklyLoading}
            teamLogoUrl={hasRowTeamBg ? teamLogoUrl ?? undefined : undefined}
            totalPointsMode={totalPointsMode}
          />
        ) : (
          <td colSpan={totalColumnCount} className="p-2 text-center text-base-content/40 text-sm">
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