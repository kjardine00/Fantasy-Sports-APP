"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { getPlayerIcon } from "@/lib/constants/assets";
import { EnrichedPlayer } from "@/lib/types/player_types";

interface PlayerRowProps {
  player: EnrichedPlayer;
  isLocked?: boolean;
  editMode?: boolean;
}

const PlayerRow = ({ player, isLocked = false, editMode = false }: PlayerRowProps) => {
  const canDrag = editMode && !isLocked;
  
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
    opacity: isLocked ? 0.7 : !editMode ? 0.85 : 1,
  };

  // Make the entire row draggable by applying listeners to all cells
  const dragHandlers = canDrag ? {
    ...listeners,
    ...attributes,
  } : {};

  const cellClassName = canDrag 
    ? "p-1 text-center cursor-grab active:cursor-grabbing" 
    : "p-1 text-center cursor-not-allowed";

  return (
    <>
      <td 
        ref={setNodeRef}
        style={style}
        {...dragHandlers}
        className={`${cellClassName} ${isLocked ? 'ring-2 ring-warning ring-inset' : ''}`}
      >
        <div className="flex items-center justify-center relative">
          {isLocked && (
            <div className="absolute top-0 right-0 bg-warning rounded-full p-0.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          <img
            src={player.character_icon || getPlayerIcon(player.name) || ""}
            alt={player.name}
            className="w-12 h-12"
          />
        </div>
      </td>
      <td 
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="text-sm">{player.name}</div>
      </td>
      <td 
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="text-xs">{player.team_name || 'N/A'}</div>
      </td>
      <td 
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="text-xs">{player.batting_stat_bar || 0}</div>
      </td>
      <td 
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="text-xs">{player.pitching_stat_bar || 0}</div>
      </td>
      <td 
        {...dragHandlers}
        className={cellClassName}
      >
        <div className="text-xs">{player.chemistry_table_id || 0}</div>
      </td>
    </>
  );
};

export default PlayerRow;
