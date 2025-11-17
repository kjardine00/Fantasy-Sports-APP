import React from "react";
import PlayerRow from "./PlayerRow";

type PlayerRowProps = {
  id: string;
  name: string;
  team: string;
  type: string;
  bat: string;
  pitch: string;
  field: string;
  run: string;
  chem: string[];
  onTheClock: boolean;
  buttonSubmit: () => void;
  isPicking?: boolean;
};

type PlayerTableProps = {
  playerRows: PlayerRowProps[];
  uniqueTeams: string[];
  uniqueTypes: string[];
  teamFilter: string;
  typeFilter: string;
  onTeamFilterChange: (value: string) => void;
  onTypeFilterChange: (value: string) => void;
};

const PlayerTable = ({ 
  playerRows,
  uniqueTeams,
  uniqueTypes,
  teamFilter,
  typeFilter,
  onTeamFilterChange,
  onTypeFilterChange,
}: PlayerTableProps) => {
  return (
    <div>
      <div className="sort-options flex flex-row gap-2 mb-4">
        <select 
          value={teamFilter} 
          onChange={(e) => onTeamFilterChange(e.target.value)}
          className="select select-bordered"
        >
          <option value="">All Teams</option>
          {uniqueTeams.map((team) => (
            <option key={team} value={team}>
              {team}
            </option>
          ))}
        </select>

        <select 
          value={typeFilter} 
          onChange={(e) => onTypeFilterChange(e.target.value)}
          className="select select-bordered"
        >
          <option value="">All Types</option>
          {uniqueTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Player</th>
            <th>Type</th>
            <th>Bat</th>
            <th>Pitch</th>
            <th>Field</th>
            <th>Run</th>
            <th>Chem</th>
            <th>Queue/Draft</th>
          </tr>
        </thead>
        <tbody>
          {playerRows.map((player) => (
            <PlayerRow key={player.id} {...player} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default React.memo(PlayerTable);
