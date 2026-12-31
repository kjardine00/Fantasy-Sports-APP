"use client";

import React, { useEffect, useState } from "react";
import MyLeagues from "./MyLeagues";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { subscribeLocalDbChange } from "@/lib/local-db/events";
import type { League } from "@/lib/types";

const MyLeaguesDropdown = ({ userId }: { userId: string }) => {
  const [leagues, setLeagues] = useState<League[] | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const load = async () => {
      const result = await LeagueService.getAllLeaguesByUserId(userId);
      if (!cancelled) setLeagues(result.data ?? []);
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, [userId]);

  if (!userId || !leagues || leagues.length === 0) {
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
