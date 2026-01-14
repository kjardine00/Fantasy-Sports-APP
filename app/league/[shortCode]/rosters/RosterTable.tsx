import React from 'react';
import DefaultIcon from '@/app/components/Default/IconDefault';
import Image from 'next/image';
import { RosterDisplayPlayer } from '@/lib/types/roster_display_types';
import { getPlayerIcon } from '@/lib/constants/assets';

interface RosterTableProps {
  roster: RosterDisplayPlayer[];
}

const RosterTable: React.FC<RosterTableProps> = ({ roster }) => {
  // Group roster by slot_role and sort
  const activePlayers = roster
    .filter((r) => r.slot_role === 'Active' && r.player_name)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  const pitchers = roster
    .filter((r) => r.slot_role === 'Pitcher' && r.player_name)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  const benchPlayers = roster
    .filter((r) => r.slot_role === 'Bench' && r.player_name)
    .sort((a, b) => (a.slot_number ?? 0) - (b.slot_number ?? 0));

  // Combine all players for display: Pitchers first, then Active, then Bench
  const displayPlayers = [
    ...pitchers.map((r) => ({ slot: 'P', name: r.player_name, playerName: r.player_name })),
    ...activePlayers.map((r, idx) => ({ slot: `${idx + 1}`, name: r.player_name, playerName: r.player_name })),
    ...benchPlayers.map((r) => ({ slot: 'B', name: r.player_name, playerName: r.player_name })),
  ];

  // If no players, show empty state
  if (displayPlayers.length === 0) {
    return <EmptyRosterTable />;
  }

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th className="text-left py-2 px-3 font-semibold text-sm">SLOT</th>
          <th className="text-left py-2 px-3 font-semibold text-sm">PLAYER</th>
        </tr>
      </thead>
      <tbody>
        {displayPlayers.map((item, index) => (
          <tr
            key={index}
            className={index % 2 === 0 ? 'bg-base-100' : 'bg-base-200'}
          >
            <td className="py-2 px-3 text-sm">{item.slot}</td>
            <td className="py-2 px-3 flex items-center gap-2 text-sm">
              {item.name && item.playerName ? (
                <span className="flex flex-row gap-2 items-center">
                  {getPlayerIcon(item.playerName) ? (
                    <Image
                      src={getPlayerIcon(item.playerName)!}
                      alt={item.playerName}
                      width={64}
                      height={64}
                      className="w-8 h-8 object-contain"
                    />
                  ) : (
                    <DefaultIcon name="plus" />
                  )}
                  {item.name}
                </span>
              ) : (
                <>
                  <DefaultIcon name="plus" />
                  <span className="text-base-content/70">Empty</span>
                </>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// Empty roster fallback component
const EmptyRosterTable: React.FC = () => {
  return (
    <table className="w-full">
      <thead>
        <tr>
          <th className="text-left py-2 px-3 font-semibold text-sm">SLOT</th>
          <th className="text-left py-2 px-3 font-semibold text-sm">PLAYER</th>
        </tr>
      </thead>
      <tbody>
        <tr className="bg-base-100">
          <td className="py-2 px-3 text-sm">P</td>
          <td className="py-2 px-3 flex items-center gap-2 text-sm">
            <DefaultIcon name="plus" />
            <span className="text-base-content/70">Empty</span>
          </td>
        </tr>
      </tbody>
    </table>
  );
};

export default RosterTable;