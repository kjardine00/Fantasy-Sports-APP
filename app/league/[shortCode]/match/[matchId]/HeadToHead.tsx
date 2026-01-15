import React from "react";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

const HeadToHead = () => {
  return (
    <div className="card bg-base-200 shadow-lg border border-base-300 m-4">
      <div className="card-body flex flex-row justify-between">
        <div className="away-team flex flex-row gap-2 p-2">
          <img
            src={getDefaultTeamIcon(1) ?? ""}
            alt="Away Team"
            width={100}
            height={100}
          />
          <div className="p-2">
            <h2 className="text-2xl font-bold">Team Name Goes Here</h2>
            <h3 className="text-lg font-bold">0-0-0</h3>
            <h3 className="text-lg">Manager Name Goes Here</h3>
          </div>
        </div>

        <div className="divider divider-horizontal"></div>

        <div className="home-team flex flex-row gap-2 p-2">
          <div className="text-right p-2">
            <h2 className="text-2xl font-bold">Team Name Goes Here</h2>
            <h3 className="text-lg font-bold">0-0-0</h3>
            <h3 className="text-lg">Manager Name Goes Here</h3>
          </div>
          <img
            src={getDefaultTeamIcon(10) ?? ""}
            alt="Home Team"
            width={100}
            height={100}
          />
        </div>
      </div>
    </div>
  );
};

export default HeadToHead;
