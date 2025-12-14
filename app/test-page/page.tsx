"use client";

import DraggablePlayer from "../team/components/RosterCard/Drag&DropLineUp/DraggablePlayer";
import ButtonDefault from "../components/Default/ButtonDefault";
import { useState } from "react";

const TestInvitePage = () => {
  const [isOnBench, setIsOnBench] = useState<boolean>(true);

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
            <DraggablePlayer isOnBench={isOnBench} />
            <DraggablePlayer isOnBench={isOnBench} />
            <DraggablePlayer isOnBench={isOnBench} />
          </tbody>
        </table>
      ) : (
        <div className="flex flex-row gap-2">
          <DraggablePlayer isOnBench={isOnBench} />
          <DraggablePlayer isOnBench={isOnBench} />
          <DraggablePlayer isOnBench={isOnBench} />
          <DraggablePlayer isOnBench={isOnBench} />
          <DraggablePlayer isOnBench={isOnBench} />
          <DraggablePlayer isOnBench={isOnBench} />
        </div>
      )}
    </div>
  );
};

export default TestInvitePage;
