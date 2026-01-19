"use client";

import React, { createContext, useContext, ReactNode, useMemo } from "react";
import { League, LeagueMember, Profile } from "@/lib/types";

interface LeagueContextType {
    league: League;
    leagueMember: LeagueMember;
    profile: Profile;
    allMembers: LeagueMember[];
    isCommissioner: boolean;
  }

const LeagueContext = createContext<LeagueContextType | undefined>(undefined);

interface LeagueProviderProps {
    children: ReactNode;
    league: League;
    leagueMember: LeagueMember;
    profile: Profile;
    allMembers: LeagueMember[];
  }

  export const LeagueProvider: React.FC<LeagueProviderProps> = ({
    children,
    league,
    leagueMember,
    profile,
    allMembers,
  }) => {
    const isCommissioner = leagueMember.role === "commissioner";

    // Use useMemo to ensure context value updates when props change
    const contextValue = useMemo(
      () => ({
        league,
        leagueMember,
        profile,
        allMembers,
        isCommissioner,
      }),
      [league, leagueMember, profile, allMembers, isCommissioner]
    );

    return (
        <LeagueContext.Provider value={contextValue}>
            {children}
        </LeagueContext.Provider>
    )
}

export const useLeague = () => {
    const context = useContext(LeagueContext);
    if (!context) {
        throw new Error("useLeague must be used within a LeagueProvider");
    }
    return context;
}