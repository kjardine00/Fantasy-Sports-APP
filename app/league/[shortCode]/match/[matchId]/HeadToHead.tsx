import React from "react";
import { getDefaultTeamIcon } from "@/lib/constants/assets";
import Image from "next/image";

interface HeadToHeadProps {
  user1Team: string;
  user1Record: string;
  user1Manager: string;
  user1Icon: string | null | undefined;
  user1LeagueNumber: number | undefined;
  user1Score: number;
  user2Team: string;
  user2Record: string;
  user2Manager: string;
  user2Icon: string | null | undefined;
  user2LeagueNumber: number | undefined;
  user2Score: number;
}

const HeadToHead: React.FC<HeadToHeadProps> = ({
  user1Team,
  user1Record,
  user1Manager,
  user1Icon,
  user1LeagueNumber,
  user1Score,
  user2Team,
  user2Record,
  user2Manager,
  user2Icon,
  user2LeagueNumber,
  user2Score,
}) => {
  // Determine team icons - use custom icon if available, otherwise use default based on league number
  const awayTeamIcon = user1Icon || (user1LeagueNumber ? getDefaultTeamIcon(user1LeagueNumber) : null) || "";
  const homeTeamIcon = user2Icon || (user2LeagueNumber ? getDefaultTeamIcon(user2LeagueNumber) : null) || "";

  return (
    <div className="card bg-base-200 shadow-lg border border-base-300 m-4">
      <div className="card-body flex flex-row justify-between">
        <div className="away-team flex flex-row items-center gap-2 p-2">
          {awayTeamIcon && (
            <Image
              src={awayTeamIcon}
              alt={user1Team}
              width={100}
              height={100}
              className="object-contain"
            />
          )}
          <div className="p-2">
            <h2 className="text-2xl font-bold">{user1Team}</h2>
            <h3 className="text-lg font-bold">{user1Record}</h3>
            <h3 className="text-lg">{user1Manager}</h3>
          </div>
        </div>

          <div className="flex flex-row items-center justify-center">
            <div className="p-2 ml-auto self-center">
              <h3 className="text-2xl font-bold">{user1Score.toFixed(1)}</h3>
            </div>

            <div className="divider divider-horizontal"></div>

            <div className="p-2 ml-auto self-center">
              <h3 className="text-2xl font-bold">{user2Score.toFixed(1)}</h3>
            </div>
          </div>

        <div className="home-team flex flex-row gap-2 p-2">
          <div className="text-right p-2">
            <h2 className="text-2xl font-bold">{user2Team}</h2>
            <h3 className="text-lg font-bold">{user2Record}</h3>
            <h3 className="text-lg">{user2Manager}</h3>
          </div>
          {homeTeamIcon && (
            <Image
              src={homeTeamIcon}
              alt={user2Team}
              width={100}
              height={100}
              className="object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default HeadToHead;
