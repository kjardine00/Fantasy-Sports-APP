"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Lock } from "lucide-react";
import { getPlayerIcon } from "@/lib/constants/assets";
import { PlayerWeekly } from "@/lib/types";
import { EnrichedPlayer } from "@/lib/types/player_types";
import type { LineupStatColumn } from "../lineup_columns";
import type { PlayerWeeklyStatKey } from "../lineup_columns";

const SCORE_KEYS: Set<PlayerWeeklyStatKey> = new Set([
  "hitter_score",
  "pitching_score",
  "fielder_points",
  "total_points",
]);

function formatStatValue(key: PlayerWeeklyStatKey, raw: number | string | null | undefined): string {
  if (raw === undefined || raw === null) return "–";
  const num = typeof raw === "string" ? parseFloat(raw) : raw;
  if (Number.isNaN(num)) return "–";
  if (key === "outspitched") {
    return (num / 3).toFixed(1);
  }
  if (SCORE_KEYS.has(key)) {
    return num % 1 === 0 ? String(Math.round(num)) : num.toFixed(1);
  }
  return String(Math.round(num));
}

/** How to compute the "Total" column when col.key === "total_points". */
export type TotalPointsMode = "all" | "batting" | "pitching";

interface PlayerRowProps {
  player: EnrichedPlayer;
  isLocked?: boolean;
  editMode?: boolean;
  /** When set, row shows icon + name + stat columns (player_weekly); team bg is on row in DroppableSlot */
  statColumns?: LineupStatColumn[];
  /** player_weekly for the selected week; stat cells show value or "–" */
  playerWeekly?: PlayerWeekly | null;
  /** When true and no playerWeekly yet, stat cells show "..." */
  playerWeeklyLoading?: boolean;
  /** When set, first cell shows team logo as row background (ProposeTradeModal-style layers) */
  teamLogoUrl?: string | null;
  /** How to compute total_points: "all" = B+P+F, "batting" = hitter_score + fielder_points, "pitching" = pitching_score + fielder_points. Omit in zones that don't show Total. */
  totalPointsMode?: TotalPointsMode;
}

function computeTotalPoints(
  playerWeekly: PlayerWeekly,
  mode: TotalPointsMode
): number {
  const h = playerWeekly.hitter_score ?? 0;
  const p = playerWeekly.pitching_score ?? 0;
  const f = playerWeekly.fielder_points ?? 0;
  if (mode === "batting") return h + f;
  if (mode === "pitching") return p + f;
  return h + p + f;
}

const PlayerRow = ({ player, isLocked = false, editMode = false, statColumns, playerWeekly = null, playerWeeklyLoading = false, teamLogoUrl = null, totalPointsMode = "all" }: PlayerRowProps) => {
  const canDrag = editMode && !isLocked;
  const displayName = player.nickname ?? player.name;
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `player-${player.id}`,
    disabled: !canDrag,
  });

  // Only apply transform if dragging, and ensure it doesn't break layout
  const style = isDragging && transform ? {
    transform: CSS.Translate.toString(transform),
    opacity: 0.5,
    zIndex: 1000,
  } : {
    opacity: !editMode ? 0.85 : 1,
  };

  // Make the entire row draggable by applying listeners to all cells
  const dragHandlers = canDrag ? {
    ...listeners,
    ...attributes,
  } : {};

  const cellClassName = canDrag
    ? "p-1 text-center cursor-grab active:cursor-grabbing"
    : editMode && isLocked
      ? "p-1 text-center cursor-not-allowed"
      : "p-1 text-center";

  // Table layout: icon + name + stat columns; row team bg (ProposeTradeModal-style) in first cell when teamLogoUrl set
  if (statColumns && statColumns.length > 0) {
    const avatarContent = (
      <div className="flex items-center justify-center gap-1">
        <img
          src={player.character_icon || getPlayerIcon(player.name) || ""}
          alt={displayName}
          className="w-12 h-12 object-contain"
        />
        {isLocked && <Lock className="w-9 h-9 shrink-0" aria-hidden />}
      </div>
    );

    return (
      <>
        <td
          ref={setNodeRef}
          style={style}
          {...dragHandlers}
          className={`${cellClassName} relative overflow-visible`}
        >
          {teamLogoUrl && (
            <>
              <div
                className="absolute inset-y-0 left-0 w-screen max-w-[1200px] pointer-events-none bg-no-repeat"
                style={{
                  backgroundImage: `url("${encodeURI(teamLogoUrl)}")`,
                  backgroundSize: "32%",
                  backgroundPosition: "20% center",
                  opacity: 0.4,
                  maskImage:
                    "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
                  WebkitMaskImage:
                    "linear-gradient(to right, transparent 0%, black 15%, black 85%, transparent 100%)",
                }}
                aria-hidden
              />
              {/* Overlay matches row background (base-200) so no light patch or hard edge */}
              <div
                className="absolute inset-y-0 left-0 w-screen max-w-[1200px] pointer-events-none bg-base-200/75"
                aria-hidden
              />
            </>
          )}
          {teamLogoUrl ? <div className="relative z-10">{avatarContent}</div> : avatarContent}
        </td>
        <td {...dragHandlers} className={`${cellClassName} ${teamLogoUrl ? "relative z-10" : ""}`}>
          <div className="text-sm">{displayName}</div>
        </td>
        {statColumns.map((col) => {
          const raw =
            col.key === "total_points" && playerWeekly
              ? computeTotalPoints(playerWeekly, totalPointsMode)
              : playerWeekly?.[col.key as keyof PlayerWeekly];
          const display =
            playerWeeklyLoading && !playerWeekly
              ? "..."
              : formatStatValue(col.key as PlayerWeeklyStatKey, raw as number | null | undefined);
          const isPointsColumn = SCORE_KEYS.has(col.key as PlayerWeeklyStatKey);
          return (
            <td
              key={String(col.key)}
              {...dragHandlers}
              className={`${cellClassName} ${teamLogoUrl ? "relative z-10" : ""}`}
            >
              <div className={`text-xs text-center ${isPointsColumn ? "font-bold" : ""}`}>{display}</div>
            </td>
          );
        })}
      </>
    );
  }

  // Legacy layout: icon + name + team + batting/pitching/chemistry
  return (
    <>
      <td
        ref={setNodeRef}
        style={style}
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="flex items-center justify-center gap-1">
          <img
            src={player.character_icon || getPlayerIcon(player.name) || ""}
            alt={displayName}
            className="w-12 h-12 object-contain"
          />
          {isLocked && <Lock className="w-9 h-9 shrink-0" aria-hidden />}
        </div>
      </td>
      <td {...dragHandlers} className={cellClassName}>
        <div className="text-sm">{displayName}</div>
      </td>
      <td {...dragHandlers} className={cellClassName}>
        <div className="text-xs">{player.team_name || "N/A"}</div>
      </td>
      <td {...dragHandlers} className={cellClassName}>
        <div className="text-xs">{player.batting_stat_bar ?? 0}</div>
      </td>
      <td {...dragHandlers} className={cellClassName}>
        <div className="text-xs">{player.pitching_stat_bar ?? 0}</div>
      </td>
      <td {...dragHandlers} className={cellClassName}>
        <div className="text-xs">{player.chemistry_table_id ?? 0}</div>
      </td>
    </>
  );
};

export default PlayerRow;
