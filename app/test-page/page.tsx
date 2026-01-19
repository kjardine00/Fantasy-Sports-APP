"use client";

import DraggablePlayer from "../league/[shortCode]/team/[teamId]/components/RosterCard/Drag&DropLineUp/DraggablePlayer";
import ButtonDefault from "../components/Default/ButtonDefault";
import { useState } from "react";
import { EnrichedPlayer } from "@/lib/types/player_types";

const TestInvitePage = () => {
  const [isOnBench, setIsOnBench] = useState<boolean>(true);

  // Mock player data for testing
  const mockPlayers: EnrichedPlayer[] = [
    {
      id: "1",
      name: "Test Player 1",
      team_id: "team1",
      character_icon: "",
    },
    {
      id: "2",
      name: "Test Player 2",
      team_id: "team2",
      character_icon: "",
    },
    {
      id: "3",
      name: "Test Player 3",
      team_id: "team3",
      character_icon: "",
    },
    {
      id: "4",
      name: "Test Player 4",
      team_id: "team4",
      character_icon: "",
    },
    {
      id: "5",
      name: "Test Player 5",
      team_id: "team5",
      character_icon: "",
    },
    {
      id: "6",
      name: "Test Player 6",
      team_id: "team6",
      character_icon: "",
    },
  ];

  return (
    <div className="">
      <ButtonDefault onClick={() => setIsOnBench(!isOnBench)}>
        Toggle
      </ButtonDefault>

      {!isOnBench ? (
        <table>
          <thead>
            <tr>
              <th>Icon</th>
              <th>Name</th>
              <th>Team</th>
              <th>Pts: Batting</th>
              <th>Pts: Pitching</th>
              <th>Pts: ExtraPoints</th>
            </tr>
          </thead>
          <tbody>
            <DraggablePlayer player={mockPlayers[0]} isOnBench={isOnBench} />
            <DraggablePlayer player={mockPlayers[1]} isOnBench={isOnBench} />
            <DraggablePlayer player={mockPlayers[2]} isOnBench={isOnBench} />
          </tbody>
        </table>
      ) : (
        <div className="flex flex-row gap-2">
          <DraggablePlayer player={mockPlayers[0]} isOnBench={isOnBench} />
          <DraggablePlayer player={mockPlayers[1]} isOnBench={isOnBench} />
          <DraggablePlayer player={mockPlayers[2]} isOnBench={isOnBench} />
          <DraggablePlayer player={mockPlayers[3]} isOnBench={isOnBench} />
          <DraggablePlayer player={mockPlayers[4]} isOnBench={isOnBench} />
          <DraggablePlayer player={mockPlayers[5]} isOnBench={isOnBench} />
        </div>
      )}
    </div>
  );
};

export default TestInvitePage;
