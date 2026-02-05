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

  const user1Wins = user1Score > user2Score;
  const user2Wins = user2Score > user1Score;

  return (
    <div className="card bg-base-200 shadow-lg border border-base-300 m-4">
      <div className="card-body flex flex-row items-stretch">
        <div className="away-team flex-1 min-w-0 flex flex-row items-center gap-2 p-2">
          {awayTeamIcon && (
            <Image
              src={awayTeamIcon}
              alt={user1Team}
              width={100}
              height={100}
              className="object-contain shrink-0"
            />
          )}
          <div className="p-2 min-w-0">
            <h2 className="text-2xl font-bold truncate">{user1Team}</h2>
            <h3 className="text-lg font-bold">{user1Record}</h3>
            <h3 className="text-lg truncate">{user1Manager}</h3>
          </div>
        </div>

        <div className="flex flex-row items-center shrink-0 min-w-[380px]">
          <div className="flex-1 flex justify-end items-center pr-2 min-w-0">
            {user1Wins ? (
              <span className="rounded-full bg-secondary text-secondary-content text-3xl font-bold px-8 py-[1.375rem]">
                {user1Score.toFixed(1)}
              </span>
            ) : (
              <h3 className="text-2xl font-bold">{user1Score.toFixed(1)}</h3>
            )}
          </div>

          <div className="divider divider-horizontal m-0 shrink-0"></div>

          <div className="flex-1 flex justify-start items-center pl-2 min-w-0">
            {user2Wins ? (
              <span className="rounded-full bg-secondary text-secondary-content text-3xl font-bold px-8 py-[1.375rem]">
                {user2Score.toFixed(1)}
              </span>
            ) : (
              <h3 className="text-2xl font-bold">{user2Score.toFixed(1)}</h3>
            )}
          </div>
        </div>

        <div className="home-team flex-1 min-w-0 flex flex-row gap-2 p-2 justify-end">
          <div className="text-right p-2 min-w-0">
            <h2 className="text-2xl font-bold truncate">{user2Team}</h2>
            <h3 className="text-lg font-bold">{user2Record}</h3>
            <h3 className="text-lg truncate">{user2Manager}</h3>
          </div>
          {homeTeamIcon && (
            <Image
              src={homeTeamIcon}
              alt={user2Team}
              width={100}
              height={100}
              className="object-contain shrink-0"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default HeadToHead;
