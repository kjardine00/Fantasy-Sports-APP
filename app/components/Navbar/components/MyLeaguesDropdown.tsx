import React from "react";
import MyLeagues from "./MyLeagues";
import { LeagueService } from "@/lib/services/league/leagues_service";

const MyLeaguesDropdown = async ({ userId }: { userId: string }) => {
  if (!userId) {
    return null;
  }

  const leagues = await LeagueService.getAllLeaguesByUserId(userId);

  // Hide dropdown if there's an error or no leagues
  if (leagues.error || !leagues.data || leagues.data.length === 0) {
    return null;
  }

  return (
    <div className="dropdown dropdown-bottom">
      <div
        tabIndex={0}
        role="button"
        className="whitespace-nowrap font-medium px-3 py-2 cursor-pointer"
      >
        My Leagues
      </div>
      <ul
        tabIndex={0}
        className="menu menu-md dropdown-content bg-base-200 rounded-box z-[60] w-52 p-2 shadow"
        style={{ top: '100%', marginTop: '0.5rem' }}
      >
        <MyLeagues userId={userId} />
      </ul>
    </div>
  );
};

export default MyLeaguesDropdown;
