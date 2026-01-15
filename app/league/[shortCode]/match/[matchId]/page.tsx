import { PageContainer, PageHeader } from "@/app/components/Layout";
import React from "react";
import HeadToHead from "./HeadToHead";
import RosterCard from "@/app/league/components/RosterCard";
import { requireAuth } from "@/lib/contexts/UserContext";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { redirect } from "next/navigation";
import { TeamService } from "@/lib/services/team/team_service";

interface MatchPageProps {
  params: Promise<{
    shortCode: string;
    matchId: string;
  }>;
}

export const MatchPage = async ({ params }: MatchPageProps) => {
  const { shortCode, matchId } = await params;

  const user = await requireAuth();
  const currentUserId = user.user.id;

  const league = await LeagueService.getLeagueByShortCode(shortCode);
  if (league.error || !league.data) {
    console.error(league.error);
  }

  const member = await MembersService.getLeagueMember(league.data?.id!, currentUserId);
  if (member.error || !member.data) {
    console.error(member.error);
  }

  const roster = await TeamService.getRosterForWeek(league.data?.id!, currentUserId, 1);
  if (roster.error || !roster.data) {
    console.error(roster.error);
  }

  return (
    <PageContainer>
      <PageHeader
        title="Match"
        breadcrumb={{
          label: "Match",
          href: `/league/${shortCode}`,
        }}
      />

      <HeadToHead />

      <div className="flex flex-row gap-4">
        <RosterCard
          member={member}
          roster={roster}
          currentUserId={currentUserId}
        />
        <RosterCard
          member={member}
          roster={roster}
          currentUserId={currentUserId}
        />
      </div>
    </PageContainer>
  );
};

export default MatchPage;
