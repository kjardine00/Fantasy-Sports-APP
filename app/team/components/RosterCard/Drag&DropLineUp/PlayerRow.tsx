"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { getPlayerIcon } from "@/lib/assets";
import { EnrichedPlayer } from "@/lib/types/player_types";

interface PlayerRowProps {
  player: EnrichedPlayer;
}

const PlayerRow = ({ player }: PlayerRowProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `player-${player.id}`,
  });

  // Only apply transform if dragging, and ensure it doesn't break layout
  const style = isDragging && transform ? {
    transform: CSS.Translate.toString(transform),
    opacity: 0.5,
    zIndex: 1000,
  } : {
    opacity: 1,
  };

  // Make the entire row draggable by applying listeners to all cells
  const dragHandlers = {
    ...listeners,
    ...attributes,
  };

  return (
    <>
      <td 
        ref={setNodeRef}
        style={style}
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center justify-center">
          <img
            src={player.character_icon || getPlayerIcon(player.name) || ""}
            alt={player.name}
            className="w-16 h-16"
          />
        </div>
      </td>
      <td 
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="text-lg">{player.name}</div>
      </td>
      <td 
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="text-sm">{player.team_name || 'N/A'}</div>
      </td>
      <td 
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="text-sm">{player.batting_stat_bar || 0}</div>
      </td>
      <td 
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="text-sm">{player.pitching_stat_bar || 0}</div>
      </td>
      <td 
        {...dragHandlers}
        className="p-2 text-center cursor-grab active:cursor-grabbing"
      >
        <div className="text-sm">{player.chemistry_table_id || 0}</div>
      </td>
    </>
  );
};

export default PlayerRow;
