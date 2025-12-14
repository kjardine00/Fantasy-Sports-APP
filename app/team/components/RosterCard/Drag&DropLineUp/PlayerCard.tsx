"use client";

import React from "react";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { getPlayerIcon } from "@/lib/assets";
import { EnrichedPlayer } from "@/lib/types/player_types";

interface PlayerCardProps {
  player: EnrichedPlayer;
}

const PlayerCard = ({ player }: PlayerCardProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `player-${player.id}`,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="cursor-grab active:cursor-grabbing"
      role="button"
      aria-label={`Drag ${player.name} to move between zones`}
      tabIndex={0}
    >
      <div className="card bg-base-200 card-xl shadow-sm">
        <div className="player-name flex flex-col items-center gap-2 p-2">
          <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center">
            <img
              src={player.character_icon || getPlayerIcon(player.name) || ""}
              alt={player.name}
              className="w-20 h-20"
            />
          </div>
          <div className="text-lg text-center w-24">{player.name}</div>
        </div>
      </div>
    </div>
  );
};

export default PlayerCard;
