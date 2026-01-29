import React from "react";
import { useDraft } from "../../context/DraftContext";
import { getRealTeamIcon } from "@/lib/constants/real-team-assets";

const Roster = () => {
  const { myRoster } = useDraft();

  return (
    <div>
      <div className="flex flex-row items-center justify-between gap-2">
        <div className="text-lg font-bold ">Roster</div>
        {/* <select defaultValue="My Team" className="select select-secondary rounded-full w-60">
          <option>My Team</option>
          <option>One Opp Team</option>
          <option>Two Opp Team</option>
          <option>Three Opp Team</option>
          <option>Four Opp Team</option>
        </select> */}
      </div>

      <div className="divider w-full my-2 mx-0"></div>

      {!myRoster || myRoster.length === 0 ? (
        <div className="text-base-content/70">No players in roster yet</div>
      ) : (
        myRoster.map((pick, index) => {
          const player = pick.player; // Already enriched!
          const teamIconUrl = player.team_name ? getRealTeamIcon(player.team_name) : null;

          return (
            <div key={pick.id || index} className="m-0 p-0">
              <div className="flex flex-row items-center gap-2 my-2 mx-0">
                <div className="text-2xl font-bold">{index + 1}</div>
                <img 
                  src={player.character_icon ?? ""} 
                  alt={player.name} 
                  className="w-10 h-10" 
                />
                <div className="text-lg">{player.name}</div>
                {teamIconUrl && (
                  <img
                    src={teamIconUrl}
                    alt={player.team_name || ""}
                    className="w-10 h-10 ml-auto mr-2"
                  />
                )}
              </div>
              <div className={index < myRoster.length - 1 ? `divider m-0 p-0` : ''}></div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default Roster;
