"use client";

import React from "react";
import { League } from "@/lib/types/database_types";
import LeagueRow from "./LeagueRow";

interface LeaguesListProps {
  leagues: League[];
  joiningLeagueId: string | null;
  onJoinLeague: (leagueId: string) => void;
}

const LeaguesList = ({ leagues, joiningLeagueId, onJoinLeague }: LeaguesListProps) => {
  if (leagues.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-base-content/70">No public leagues available at this time.</p>
        <p className="text-sm text-base-content/50 mt-2">Check back later or create your own league!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {leagues.map((league) => (
        <LeagueRow
          key={league.id}
          league={league}
          isJoining={joiningLeagueId === league.id}
          onJoin={onJoinLeague}
        />
      ))}
    </div>
  );
};

export default LeaguesList;

