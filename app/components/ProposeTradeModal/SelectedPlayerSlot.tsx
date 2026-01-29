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
  /** Shown centered in the slot when no player is selected */
  emptyLabel?: string;
  /** League member's team_icon URL for slot background (when a player is selected) */
  teamIconUrl?: string | null;
}

const SelectedPlayerSlot = ({
  player,
  onRemove,
  showTeamJersey = false,
  emptyLabel,
  teamIconUrl,
}: SelectedPlayerSlotProps) => {
  const jerseyUrl = player && showTeamJersey ? getRealTeamJersey(player.player_team) : null;
  const showTeamIconBg = !!teamIconUrl;

  return (
    <div className="relative rounded-xl border border-base-300 bg-base-200/40 p-3 h-[140px] flex items-center justify-center overflow-hidden">
      {showTeamIconBg && (
        <div
          className="absolute inset-0 pointer-events-none rounded-xl bg-no-repeat bg-center"
          style={{
            backgroundImage: `url("${encodeURI(teamIconUrl!)}")`,
            backgroundSize: "55%",
            opacity: 0.5,
            maskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
            WebkitMaskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
          }}
          aria-hidden
        />
      )}
      {showTeamIconBg && (
        <div
          className="absolute inset-0 pointer-events-none rounded-xl bg-base-100/55"
          aria-hidden
        />
      )}
      {player ? (
        <button
          type="button"
          onClick={onRemove}
          className="relative z-10 p-2 rounded-2xl hover:bg-base-200/60 transition"
          title="Click to remove"
        >
          <PlayerIcon name={player.player_name} size={96} />
        </button>
      ) : emptyLabel ? (
        <span className="relative z-10 text-sm font-medium opacity-80 text-center">{emptyLabel}</span>
      ) : null}
      {jerseyUrl && (
        <div className="absolute bottom-2 right-2 w-16 h-16 shrink-0 overflow-hidden rounded-lg z-10">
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
