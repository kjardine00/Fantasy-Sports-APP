"use client";

import React from "react";
import { League } from "@/lib/types";
import LeagueRow from "./LeagueRow";

interface LeagueWithMembers extends League {
  currentMembers: number;
  inviteToken?: string;
}

interface LeaguesListProps {
  leagues: LeagueWithMembers[];
  joiningLeagueId: string | null;
  setJoiningLeagueId: (id: string | null) => void;
}

const LeaguesList = ({ leagues, joiningLeagueId, setJoiningLeagueId }: LeaguesListProps) => {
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
          setJoiningLeagueId={setJoiningLeagueId}
        />
      ))}
    </div>
  );
};

export default LeaguesList;

