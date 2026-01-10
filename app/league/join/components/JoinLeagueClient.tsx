"use client";

import React, { useState } from "react";
import { League } from "@/lib/types";
import LeaguesList from "./LeaguesList";

interface LeagueWithMembers extends League {
  currentMembers: number;
  inviteToken?: string;
}

interface JoinLeagueClientProps {
  initialLeagues: LeagueWithMembers[];
}

const JoinLeagueClient = ({ initialLeagues }: JoinLeagueClientProps) => {
  const [leagues] = useState<LeagueWithMembers[]>(initialLeagues);
  const [joiningLeagueId, setJoiningLeagueId] = useState<string | null>(null);

  return (
    <>
      <LeaguesList
        leagues={leagues}
        joiningLeagueId={joiningLeagueId}
        setJoiningLeagueId={setJoiningLeagueId}
      />
    </>
  );
};

export default JoinLeagueClient;
