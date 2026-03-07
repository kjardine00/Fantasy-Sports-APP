"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Lock } from "lucide-react";
import { getPlayerIcon } from "@/lib/constants/assets";
import { EnrichedPlayer } from "@/lib/types/player_types";

interface PlayerCardProps {
  player: EnrichedPlayer;
  isLocked?: boolean;
  editMode?: boolean;
}

const PlayerCard = ({ player, isLocked = false, editMode = false }: PlayerCardProps) => {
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

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : !editMode ? 0.85 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canDrag ? listeners : {})}
      {...attributes}
      className={canDrag ? "cursor-grab active:cursor-grabbing" : editMode && isLocked ? "cursor-not-allowed" : ""}
      role={canDrag ? "button" : undefined}
      aria-label={canDrag ? `Drag ${displayName} to move between zones` : isLocked ? `${displayName} is locked` : "Edit mode disabled"}
      tabIndex={canDrag ? 0 : undefined}
    >
      <div className="card bg-base-200 shadow-sm">
        <div className="player-name flex flex-col items-center gap-1 p-1.5">
          <div className="flex items-center justify-center gap-1">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
              <img
                src={player.character_icon || getPlayerIcon(player.name) || ""}
                alt={displayName}
                className="w-14 h-14 object-contain"
              />
            </div>
            {isLocked && <Lock className="w-[2.625rem] h-[2.625rem] shrink-0" aria-hidden />}
          </div>
          <div className="text-xs text-center w-16 truncate">{displayName}</div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
