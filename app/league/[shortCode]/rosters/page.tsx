import React from "react";
import { redirect } from "next/navigation";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { MembersService } from "@/lib/services/league/members_service";
import { MatchupService } from "@/lib/services/matchup/matchups_service";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { TeamService } from "@/lib/services/team/team_service";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import { requireAuth } from "@/lib/contexts/UserContext";
import { enrichedRosterToTradeRows } from "@/app/components/ProposeTradeModal/mockTradePlayers";
import RostersPageContent from "./RostersPageContent";

interface RostersPageProps {
  params: Promise<{
    shortCode: string;
  }>;
}

const RostersPage = async ({ params }: RostersPageProps) => {
  const { shortCode } = await params;

  // Get current user
  const { user } = await requireAuth();
  const currentUserId = user.id;

  // Fetch league data
  const leagueResult = await LeagueService.getLeagueByShortCode(shortCode);
  if (leagueResult.error || !leagueResult.data) {
    console.error(leagueResult.error);
    redirect("/");
  }

  const league = leagueResult.data;

  const [membersResult, weekResult, recordsResult] = await Promise.all([
    MembersService.getAllLeagueMembers(league.id!),
    TeamService.getWeek(),
    MatchupService.getAllTeamRecords(league.id!),
  ]);

  if (membersResult.error || !membersResult.data) {
    console.error(membersResult.error);
  }

  if (weekResult.error || !weekResult.data) {
    console.error(weekResult.error);
  }

  const members = membersResult.data || [];
  const globalWeek = weekResult.data?.week_number ?? 1;
  const startWeek = league.start_week ?? 1;
  const weekNumber = Math.max(globalWeek, startWeek);

  // Sort members so current user's team is first
  const sortedMembers = [...members].sort((a, b) => {
    const aIsCurrentUser = a.user_id === currentUserId;
    const bIsCurrentUser = b.user_id === currentUserId;
    if (aIsCurrentUser && !bIsCurrentUser) return -1;
    if (!aIsCurrentUser && bIsCurrentUser) return 1;
    return 0;
  });

  // OPTIMIZED: Fetch all rosters in parallel using lightweight join queries
  const rosterResults = await Promise.all(
    sortedMembers.map((member) =>
      TeamService.getRosterDisplayForWeek(league.id!, member.user_id!, weekNumber)
    )
  );

  // Map rosters to their respective members (plain object for server→client serialization)
  const rostersByUserId: Record<string, RosterDisplayPlayer[]> = {};
  rosterResults.forEach((rosterResult, index) => {
    if (rosterResult.data) {
      const userId = sortedMembers[index].user_id!;
      rostersByUserId[userId] = rosterResult.data;
    }
  });

  // Current user's enriched roster for the trade modal
  const yourEnrichedRosterResult = await TeamService.getEnrichedRosterForWeek(
    league.id!,
    currentUserId,
    weekNumber
  );
  const yourRosterForTrade = yourEnrichedRosterResult.data
    ? enrichedRosterToTradeRows(yourEnrichedRosterResult.data)
    : [];

  // Other teams for the trade modal dropdown (exclude current user)
  const otherTeams = members
    .filter((m) => m.user_id !== currentUserId && m.status !== "Deleted")
    .map((m) => ({
      id: m.id,
      teamName: m.team_name ?? "Team",
      userId: m.user_id,
      teamIcon: m.team_icon ?? null,
    }));

  const currentUserMember = members.find((m) => m.user_id === currentUserId);
  const yourTeamIcon = currentUserMember?.team_icon ?? null;

  const recordsByUserId = recordsResult.data ?? {};

  return (
    <PageContainer>
      <PageHeader
        title="Rosters"
        breadcrumb={{
          label: `${league.name} page`,
          href: `/league/${league.short_code || ""}`,
        }}
        actions={null}
      />

      <RostersPageContent
        leagueId={league.id!}
        weekNumber={weekNumber}
        currentUserId={currentUserId}
        leagueShortCode={shortCode}
        yourRosterForTrade={yourRosterForTrade}
        otherTeams={otherTeams}
        yourTeamIcon={yourTeamIcon}
        sortedMembers={sortedMembers}
        rostersByUserId={rostersByUserId}
        recordsByUserId={recordsByUserId}
      />
    </PageContainer>
  );
};

export default RostersPage;
