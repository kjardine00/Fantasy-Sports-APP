"use client";

import { TradeRosterPlayerRow } from "./mockTradePlayers";
import PlayerRow from "./PlayerRow";

export interface TradeRosterListProps {
  title: string;
  players: TradeRosterPlayerRow[];
  selectedId: string | null;
  onSelect: (playerId: string) => void;
}

const TradeRosterList = ({
  title,
  players,
  selectedId,
  onSelect,
}: TradeRosterListProps) => {
  return (
    <div className="rounded-xl border border-base-300 bg-base-100 p-2">
      <div className="text-xs font-medium opacity-70 px-1 pb-2">
        {title} ({players.length})
      </div>
      <div className="max-h-72 overflow-auto flex flex-col gap-2">
        {players.map((p) => (
          <PlayerRow
            key={p.id}
            player={p}
            selected={selectedId === p.id}
            onToggle={() => onSelect(p.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default TradeRosterList;
