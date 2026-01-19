import Link from "next/link";
import React from "react";

interface TeamInfoCardProps {
  teamName: string;
  teamLogo: string;
  teamRecord?: string;
  teamManager: string;
  teamRoster?: string;
  leagueShortCode: string;
  leagueName: string;
}

const TeamInfoCard = ({ 
  teamName, 
  teamLogo, 
  teamManager, 
  leagueName, 
  leagueShortCode,
}: TeamInfoCardProps) => {
  return (
    <div className="flex flex-row items-start gap-2 p-6 bg-base-200/50 rounded-xl">
      <img
        src={teamLogo ? teamLogo : "/icons/baseball-bat.svg"}
        alt="team-logo"
        className="size-32"
      />

      <div className="team-info px-4">
        <h1 className="text-2xl font-bold py-1">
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
  );
};

export default TeamInfoCard;