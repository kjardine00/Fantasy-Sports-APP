import React from "react";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/contexts/UserContext";
import { LeagueProvider } from "./LeagueContext";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { MembersService } from "@/lib/services/league/members_service";
import { findWeek } from "@/lib/database/queries/week_queries";
import { League, LeagueMember, Profile } from "@/lib/types";
import StartWeekAlertTrigger from "./StartWeekAlertTrigger";

export const dynamic = 'force-dynamic';

interface LeagueLayoutProps {
  children: React.ReactNode;
  params: Promise<{
    shortCode: string;
  }>;
}

export default async function LeagueLayout({
  children,
  params,
}: LeagueLayoutProps) {
  const { shortCode } = await params;
  const { user, profile } = await requireAuth();

  const league = await LeagueService.getLeagueByShortCode(shortCode);
  if (league.error) {
    //TODO: Throw an error or send to error page
    console.error(league.error);
    redirect("/")
  }
  const leagueId = league.data!.id!;

  const leagueMember = await MembersService.getLeagueMember(leagueId, user.id);
  if (leagueMember.error) {
    //TODO: Throw an error or send to error page
    console.error(leagueMember.error);
    redirect("/");
  }

  const allMembers = await MembersService.getAllLeagueMembers(leagueId);
  if (allMembers.error) {
    console.error(allMembers.error);
  }

  const weekResult = await findWeek();
  const currentWeekNumber = weekResult.data?.week_number ?? null;

  return (
    <LeagueProvider
      league={league.data as League}
      leagueMember={leagueMember.data as LeagueMember}
      profile={profile as Profile}
      allMembers={(allMembers.data || []) as LeagueMember[]}
      currentWeekNumber={currentWeekNumber}
    >
      <StartWeekAlertTrigger />
      {children}
    </LeagueProvider>
  );
}
