"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { League } from "@/lib/types";
import { subscribeLocalDbChange } from "@/lib/local-db/events";

const MyLeagues = ({ userId }: { userId: string }) => {
  const [leagues, setLeagues] = useState<League[]>([]);

  useEffect(() => {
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

  if (leagues.length === 0) {
    return (
      <li>
        <Link href="/league/create" className="btn btn-primary">
          Create League
        </Link>
      </li>
    );
  }

  return (
    <>
      {leagues.map((league: League, index: number) => (
        <li key={index}>
        <Link href={`/league/${league.short_code || ""}`}>
          {league.name || "Unnamed League"}
        </Link>
      </li> 
    ))}
  </>
  );
};

export default MyLeagues;
