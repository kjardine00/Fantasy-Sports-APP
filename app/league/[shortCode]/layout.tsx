"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { requireAuth } from "@/lib/contexts/UserContext";
import { LeagueProvider } from "./LeagueContext";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { MembersService } from "@/lib/services/league/members_service";
import { findWeek } from "@/lib/database/queries/week_queries";
import { League, LeagueMember, Profile } from "@/lib/types";
import StartWeekAlertTrigger from "./StartWeekAlertTrigger";
import { subscribeLocalDbChange } from "@/lib/local-db/events";

interface LeagueLayoutProps {
  children: React.ReactNode;
}

export default function LeagueLayout({ children }: LeagueLayoutProps) {
  const params = useParams();
  const router = useRouter();
  const shortCode = params.shortCode as string;

  const [league, setLeague] = useState<League | null>(null);
  const [leagueMember, setLeagueMember] = useState<LeagueMember | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allMembers, setAllMembers] = useState<LeagueMember[]>([]);
  const [currentWeekNumber, setCurrentWeekNumber] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const { user, profile: currentProfile } = await requireAuth();
        const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
        if (leagueResult.error || !leagueResult.data) {
          router.replace("/");
          return;
        }

        const memberResult = await MembersService.getLeagueMember(
          leagueResult.data.id,
          user.id
        );
        if (memberResult.error || !memberResult.data) {
          router.replace("/");
          return;
        }

        const membersResult = await MembersService.getAllLeagueMembers(
          leagueResult.data.id
        );
        const weekResult = await findWeek();

        if (cancelled) return;
        setLeague(leagueResult.data);
        setLeagueMember(memberResult.data);
        setProfile((currentProfile as Profile) ?? null);
        setAllMembers((membersResult.data || []) as LeagueMember[]);
        setCurrentWeekNumber(weekResult.data?.week_number ?? null);
        setReady(true);
      } catch {
        router.replace("/");
      }
    };

    void load();
    const unsubscribe = subscribeLocalDbChange(() => {
      void load();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [shortCode, router]);

  if (!ready || !league || !leagueMember || !profile) {
    return null;
  }

  return (
    <LeagueProvider
      league={league}
      leagueMember={leagueMember}
      profile={profile}
      allMembers={allMembers}
      currentWeekNumber={currentWeekNumber}
    >
      <StartWeekAlertTrigger />
      {children}
    </LeagueProvider>
  );
}
