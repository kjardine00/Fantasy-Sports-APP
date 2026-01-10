import Link from "next/link";
import React from "react";
import EditTeamBtn from "./EditTeamBtn";

interface TeamInfoCardProps {
  teamName: string;
  teamLogo: string;
  teamRecord?: string;
  teamManager: string;
  teamRoster?: string;
  leagueId: string;
  leagueShortCode: string;
  leagueName: string;
  teamId: string;
}

const TeamInfoCard = ({ 
  teamName, 
  teamLogo, 
  teamManager, 
  leagueName, 
  leagueId, 
  leagueShortCode,
  teamId,
}: TeamInfoCardProps) => {
  return (
    <div className="card bg-base-200 card-xl shadow-sm">
      <div className="card-body">
        <div className="flex flex-row items-start justify-between gap-2">
          <div className="flex flex-row items-start gap-2">
            <img
              src={teamLogo ? teamLogo : "/icons/baseball-bat.svg"}
              alt="team-logo"
              className="size-32"
            />

            <div className="team-info px-4">
              <h1 className="card-title text-2xl font-bold py-1">
                {teamName ? teamName : "Loading Team Name..."}
              </h1>

              <div className="flex flex-row items-center gap-2">
                <Link
                  href={`/league/${leagueShortCode}`}
                  className="text-sm text-info font-semibold"
                >
                  {leagueName ? leagueName : "Loading League Name..."}
                </Link>
                <span className="text-sm font-semibold">|</span>
                <h4 className="text-sm font-semibold">
                  {teamManager ? teamManager : "Loading Team Manager..."}
                </h4>
              </div>
            </div>
          </div>

          <EditTeamBtn
            teamName={teamName}
            teamLogo={teamLogo}
            leagueId={leagueId}
            teamId={teamId}
          />
        </div>
      </div>
    </div>
  );
};

export default TeamInfoCard;