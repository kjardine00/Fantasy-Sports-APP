"use client";

import React from "react";
import { EnrichedPlayer } from "@/lib/types/player_types";
import PlayerRow from "./PlayerRow";
import PlayerCard from "./PlayerCard";

interface DraggablePlayerProps {
  player: EnrichedPlayer;
  isOnBench: boolean;
}

const DraggablePlayer = ({ player, isOnBench }: DraggablePlayerProps) => {
  if (isOnBench) {
    return <PlayerCard player={player} />;
  } else {
    return <PlayerRow player={player} />;
  }
};

export default DraggablePlayer;
