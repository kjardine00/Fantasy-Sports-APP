import { PageSection } from "@/app/components/Layout";
import React from "react";
import DefaultIcon from "@/app/components/Default/IconDefault";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

interface Player {
  name: string;
  points: string;
  slot: string;
}

interface RosterData {
  icon: string;
  teamName: string;
  record: string;
  players: Player[];
}

interface RosterCardProps {
  roster: RosterData;
}

const RosterCard: React.FC<RosterCardProps> = ({ roster }) => {
  return (
    <div className="card bg-base-200 card-xl shadow-lg h-full flex flex-col">
      <div className="card-body p-6 flex flex-col">
        {/* Header Section */}
        <div className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-linear-to-b from-primary to-secondary rounded-full"></div>
            <div className="w-10 h-10 rounded-full bg-base-200 flex items-center justify-center">
              <DefaultIcon name="plus" />
            </div>
            <div className="flex items-center gap-2">
              <h2 className="card-title text-lg">
                {roster.teamName || "Team Name Goes Here"}
              </h2>
              <span className="text-base font-normal">
                ({roster.record || "0-0-0"})
              </span>
            </div>
          </div>
          {/* Blue separator line */}
          <div className="h-0.5 bg-primary mt-4 rounded-full"></div>
        </div>

        {/* Roster Table Section */}
        <div className="py-2">
          <table className="w-full">
            <thead>
              <tr>
                <th className="text-left py-2 px-3 font-semibold text-sm">
                  SLOT
                </th>
                <th className="text-left py-2 px-3 font-semibold text-sm">
                  PLAYER
                </th>
              </tr>
            </thead>
            <tbody>
              {roster.players && roster.players.length > 0 ? (
                roster.players.map((player, index) => (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? "bg-base-100" : "bg-base-200"}
                  >
                    <td className="py-2 px-3 text-sm">{player.slot || "—"}</td>
                    <td className="py-2 px-3 flex items-center gap-2 text-sm">
                      {player.name ? (
                        
                        <span className="flex flex-row gap-2"> <DefaultIcon name="plus" /> {player.name}</span>
                      ) : (
                        <>
                          <DefaultIcon name="plus" />
                          <span className="text-base-content/70">Empty</span>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                // Fallback empty rows if no players data
                <>
                  <tr className="bg-base-100">
                    <td className="py-2 px-3 text-sm">QB</td>
                    <td className="py-2 px-3 flex items-center gap-2 text-sm">
                      <DefaultIcon name="plus" />
                      <span className="text-base-content/70">Empty</span>
                    </td>
                  </tr>
                  <tr className="bg-base-200">
                    <td className="py-2 px-3 text-sm">RB</td>
                    <td className="py-2 px-3 flex items-center gap-2 text-sm">
                      <DefaultIcon name="plus" />
                      <span className="text-base-content/70">Empty</span>
                    </td>
                  </tr>
                  <tr className="bg-base-100">
                    <td className="py-2 px-3 text-sm">WR</td>
                    <td className="py-2 px-3 flex items-center gap-2 text-sm">
                      <DefaultIcon name="plus" />
                      <span className="text-base-content/70">Empty</span>
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Section with Buttons */}
        <div className="card-actions justify-center pt-4">
          <ButtonDefault variant="primary" size="md">
            View Team
          </ButtonDefault>
          <ButtonDefault variant="outline-secondary" size="md">
            Propose Trade
          </ButtonDefault>
        </div>
      </div>
    </div>
  );
};

export default RosterCard;
