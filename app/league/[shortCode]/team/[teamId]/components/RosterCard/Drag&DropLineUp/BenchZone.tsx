"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { PlayerWeekly } from "@/lib/types";
import { OverTarget } from "../types";
import { EnrichedRosterPlayer } from "@/lib/types/player_types";
import { getRealTeamLogo } from "@/lib/constants/real-team-assets";
import { BENCH_TABLE_STAT_COLUMNS_NO_TOTAL } from "../lineup_columns";
import PlayerRow from "./PlayerRow";

interface BenchZoneProps {
  players: EnrichedRosterPlayer[];
  overTarget?: OverTarget | null;
  editMode: boolean;
  /** Selected week; used to decide if a player is locked (only when locked_for_week === weekNumber). */
  weekNumber?: number;
  /** player_weekly for the selected week, keyed by player_id */
  playerWeeklyByPlayerId?: Record<string, PlayerWeekly>;
  playerWeeklyLoading?: boolean;
}

/** Player is locked (for drag/UI) only when roster is locked for the selected week: locked_for_week === weekNumber. */
export function isLockedForWeek(
  rp: EnrichedRosterPlayer,
  weekNumber: number | undefined
): boolean {
  if (rp.locked !== true) return false;
  if (weekNumber === undefined) return false;
  if (rp.locked_for_week == null) return false;
  return rp.locked_for_week === weekNumber;
}

const BenchZone = ({
  players,
  overTarget,
  editMode,
  weekNumber,
  playerWeeklyByPlayerId = {},
  playerWeeklyLoading = false,
}: BenchZoneProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: "zone-bench",
  });

  const isTarget = overTarget?.zone === "bench";

  return (
    <div className="w-full">
      <h3 className="text-base font-semibold mb-2">
        Bench ({players.length})
      </h3>
      <div
        ref={setNodeRef}
        className={`
          p-2 rounded-lg border-2
          transition-colors duration-200
          ${isOver || isTarget ? "border-primary bg-primary/10" : "border-base-300 bg-base-200"}
        `}
      >
        {players.length === 0 ? (
          <div className="text-center text-base-content/40 py-8">
            {isTarget ? (
              <span className="text-primary font-semibold">Drop here to move to bench</span>
            ) : (
              "No players on bench"
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-base-300">
                  <th scope="col" className="p-1 text-center text-xs" aria-label="Player avatar" />
                  <th scope="col" className="p-1 text-center text-xs">Name</th>
                  {BENCH_TABLE_STAT_COLUMNS_NO_TOTAL.map((col) => (
                    <th key={String(col.key)} scope="col" className="p-1 text-center text-xs">
                      <span
                        className="tooltip tooltip-top before:max-w-xs"
                        data-tip={col.tooltip ?? col.label}
                      >
                        {col.label}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {players.map(
                  (rosterPlayer) =>
                    rosterPlayer.player && (() => {
                      const teamName = rosterPlayer.player.team_name ?? null;
                      const teamLogoUrl = teamName ? getRealTeamLogo(teamName) : null;
                      const hasRowTeamBg = !!teamLogoUrl;
                      return (
                        <tr
                          key={rosterPlayer.player.id}
                          className={`
                            border-b border-base-300
                            ${!hasRowTeamBg ? "bg-base-200 hover:bg-base-300" : ""}
                            ${hasRowTeamBg ? "[&>td]:bg-transparent hover:opacity-95" : ""}
                          `}
                        >
                          <PlayerRow
                            player={rosterPlayer.player}
                            isLocked={isLockedForWeek(rosterPlayer, weekNumber)}
                            editMode={editMode}
                            statColumns={BENCH_TABLE_STAT_COLUMNS_NO_TOTAL}
                            playerWeekly={
                              rosterPlayer.player.id
                                ? playerWeeklyByPlayerId[rosterPlayer.player.id] ?? null
                                : null
                            }
                            playerWeeklyLoading={playerWeeklyLoading}
                            teamLogoUrl={teamLogoUrl ?? undefined}
                          />
                        </tr>
                      );
                    })()
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default BenchZone;