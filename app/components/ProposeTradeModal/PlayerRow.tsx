"use client";

import { getRealTeamLogo } from "@/lib/constants/real-team-assets";
import { TradeRosterPlayerRow } from "./mockTradePlayers";
import PlayerIcon from "./PlayerIcon";

export interface PlayerRowProps {
  player: TradeRosterPlayerRow;
  selected: boolean;
  onToggle: () => void;
}

const PlayerRow = ({ player, selected, onToggle }: PlayerRowProps) => {
  const teamLogoUrl = getRealTeamLogo(player.player_team);

  return (
    <button
      type="button"
      onClick={onToggle}
      className={[
        "relative w-full text-left rounded-xl border min-h-[52px] px-3 py-2.5 flex items-center gap-3 transition overflow-hidden",
        selected ? "border-primary" : "border-base-300",
        !teamLogoUrl && (selected ? "bg-primary/10" : "bg-base-100"),
        !teamLogoUrl && "hover:bg-base-200/60",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {teamLogoUrl && (
        <div
          className="absolute inset-0 pointer-events-none rounded-xl bg-no-repeat"
          style={{
            backgroundImage: `url("${encodeURI(teamLogoUrl)}")`,
            backgroundSize: "55%",
            backgroundPosition: "48px center", // start after padding (12px) + player icon (36px)
            opacity: 0.5,
            // Feather: 45° diagonal — solid band over logo (right of icon), then fade toward top-right
            // Angle: change 45deg (e.g. 35deg, 55deg). Band position: adjust the % stops.
            maskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
            WebkitMaskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
          }}
          aria-hidden
        />
      )}
      {teamLogoUrl && (
        <div
          className={[
            "absolute inset-0 pointer-events-none rounded-xl",
            selected ? "bg-primary/20" : "bg-base-100/55",
          ].join(" ")}
          aria-hidden
        />
      )}
      <div className="relative z-10 flex items-center gap-3 min-w-0 flex-1">
        <PlayerIcon name={player.player_name} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="font-medium truncate">{player.player_name}</div>
            <div className="text-xs opacity-70 shrink-0">
              R{player.round} · P{player.pick_number}
            </div>
          </div>
          <div className="text-xs opacity-70 truncate">{player.player_team}</div>
        </div>
      </div>
    </button>
  );
};

export default PlayerRow;
