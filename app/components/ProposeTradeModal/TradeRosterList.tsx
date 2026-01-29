"use client";

import { TradeRosterPlayerRow } from "./mockTradePlayers";
import PlayerRow from "./PlayerRow";

export interface TradeRosterListProps {
  title: string;
  players: TradeRosterPlayerRow[];
  selectedId: string | null;
  onSelect: (playerId: string) => void;
  /** When true, show loading spinner instead of player list */
  isLoading?: boolean;
}

const TradeRosterList = ({
  title,
  players,
  selectedId,
  onSelect,
  isLoading = false,
}: TradeRosterListProps) => {
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-2">
      <div className="text-xs font-medium opacity-70 px-1 pb-2">
        {title}
      </div>
      <div className="max-h-72 overflow-auto flex flex-col gap-2 min-h-[120px]">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <span className="loading loading-spinner loading-md" />
          </div>
        ) : (
          players.map((p) => (
            <PlayerRow
              key={p.id}
              player={p}
              selected={selectedId === p.id}
              onToggle={() => onSelect(p.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TradeRosterList;
