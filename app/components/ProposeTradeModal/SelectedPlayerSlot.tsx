"use client";

import { getRealTeamJersey } from "@/lib/constants/real-team-assets";
import Image from "next/image";
import { TradeRosterPlayerRow } from "./mockTradePlayers";
import PlayerIcon from "./PlayerIcon";

export interface SelectedPlayerSlotProps {
  player: TradeRosterPlayerRow | null;
  onRemove: () => void;
  /** When true, show the player's team jersey in the bottom-right corner (e.g. "You are offering" slot) */
  showTeamJersey?: boolean;
}

const SelectedPlayerSlot = ({
  player,
  onRemove,
  showTeamJersey = false,
}: SelectedPlayerSlotProps) => {
  const jerseyUrl = player && showTeamJersey ? getRealTeamJersey(player.player_team) : null;

  return (
    <div className="relative rounded-xl border border-base-300 bg-base-200/40 p-3 h-[140px] flex items-center justify-center">
      {player ? (
        <button
          type="button"
          onClick={onRemove}
          className="p-2 rounded-2xl hover:bg-base-200/60 transition"
          title="Click to remove"
        >
          <PlayerIcon name={player.player_name} size={96} />
        </button>
      ) : null}
      {jerseyUrl && (
        <div className="absolute bottom-2 right-2 w-16 h-16 shrink-0 overflow-hidden rounded-lg">
          <Image
            src={jerseyUrl}
            alt={`${player!.player_team} jersey`}
            width={64}
            height={64}
            className="h-full w-full object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default SelectedPlayerSlot;
