"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { getPlayerIcon } from "@/lib/constants/assets";
import { EnrichedPlayer } from "@/lib/types/player_types";

interface PlayerCardProps {
  player: EnrichedPlayer;
  isLocked?: boolean;
  editMode?: boolean;
}

const PlayerCard = ({ player, isLocked = false, editMode = false }: PlayerCardProps) => {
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

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : (isLocked ? 0.7 : !editMode ? 0.85 : 1),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canDrag ? listeners : {})}
      {...attributes}
      className={canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-not-allowed"}
      role={canDrag ? "button" : undefined}
      aria-label={canDrag ? `Drag ${player.name} to move between zones` : isLocked ? `${player.name} is locked` : "Edit mode disabled"}
      tabIndex={canDrag ? 0 : undefined}
    >
      <div className={`card bg-base-200 shadow-sm ${isLocked ? 'ring-2 ring-warning' : ''}`}>
        <div className="player-name flex flex-col items-center gap-1 p-1.5 relative">
          {isLocked && (
            <div className="absolute top-0 right-0 bg-warning rounded-full p-0.5">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
          <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center">
            <img
              src={player.character_icon || getPlayerIcon(player.name) || ""}
              alt={player.name}
              className="w-14 h-14"
            />
          </div>
          <div className="text-xs text-center w-16 truncate">{player.name}</div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
