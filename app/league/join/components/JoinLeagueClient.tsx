"use client";

import { useState } from "react";
import { League } from "@/lib/types";
import LeaguesList from "./LeaguesList";

interface PublicLeagues extends League {
  inviteToken?: string;
}

interface JoinLeagueClientProps {
  initialLeagues: PublicLeagues[];
}

const JoinLeagueClient = ({ initialLeagues }: JoinLeagueClientProps) => {
  const [leagues] = useState<PublicLeagues[]>(initialLeagues);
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
