import { PageContainer, PageHeader } from "@/app/components/Layout";
import React from "react";
import HeadToHead from "./HeadToHead";
import RosterCard from "@/app/league/components/RosterCard";
import { requireAuth } from "@/lib/contexts/UserContext";
import { MembersService } from "@/lib/services/league/members_service";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { redirect } from "next/navigation";
import { TeamService } from "@/lib/services/team/team_service";
import { MatchupsService } from "@/lib/services/matchups/matchups_service";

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

  // Get league
  const league = await LeagueService.getLeagueByShortCode(shortCode);
  if (league.error || !league.data) {
    console.error(league.error);
    redirect(`/league/${shortCode}`);
  }

  // Get matchup details
  const matchupDetails = await MatchupsService.getMatchupDetails(matchId);
  if (matchupDetails.error || !matchupDetails.data) {
    console.error(matchupDetails.error);
    redirect(`/league/${shortCode}`);
  }

  const { matchup, user1Member, user1Profile, user1Record, user2Member, user2Profile, user2Record } = matchupDetails.data;

  // Ensure we have members for both teams
  if (!user1Member || !user2Member || !matchup.user2_id) {
    console.error("Missing team members for matchup");
    redirect(`/league/${shortCode}`);
  }

  // Get rosters for both teams for the matchup week
  const [user1RosterResult, user2RosterResult] = await Promise.all([
    TeamService.getRosterDisplayForWeek(league.data.id, matchup.user1_id, matchup.week_number),
    TeamService.getRosterDisplayForWeek(league.data.id, matchup.user2_id, matchup.week_number),
  ]);

  if (user1RosterResult.error || !user1RosterResult.data) {
    console.error("Failed to get user1 roster:", user1RosterResult.error);
  }

  if (user2RosterResult.error || !user2RosterResult.data) {
    console.error("Failed to get user2 roster:", user2RosterResult.error);
  }

  // Format records for display
  const formatRecord = (record: { wins: number; losses: number; draws: number }) => {
    return `${record.wins}-${record.losses}${record.draws > 0 ? `-${record.draws}` : ''}`;
  };

  return (
    <PageContainer>
      <div className="flex flex-col h-full min-h-[calc(100vh-8rem)]">
        <PageHeader
          title={`Week ${matchup.week_number} Scores`}
          breadcrumb={{
            label: `${league.data?.name || "League"}'s page`,
            href: `/league/${shortCode}`,
          }}
        />

        <HeadToHead
          user1Team={user1Member.team_name || `Team ${user1Member.league_number || ''}`}
          user1Record={formatRecord(user1Record)}
          user1Manager={user1Profile?.name || "Unknown"}
          user1Icon={user1Member.team_icon}
          user1LeagueNumber={user1Member.league_number || undefined}
          user1Score={matchup.user1_score ?? 0}
          user2Team={user2Member.team_name || `Team ${user2Member.league_number || ''}`}
          user2Record={formatRecord(user2Record)}
          user2Manager={user2Profile?.name || "Unknown"}
          user2Icon={user2Member.team_icon}
          user2LeagueNumber={user2Member.league_number || undefined}
          user2Score={matchup.user2_score ?? 0}
        />

        <div className="flex flex-row justify-center gap-4 flex-1 m-4">
          <RosterCard
            member={user1Member}
            roster={user1RosterResult.data || []}
            currentUserId={currentUserId}
            leagueShortCode={shortCode}
            record={formatRecord(user1Record)}
          />
          <RosterCard
            member={user2Member}
            roster={user2RosterResult.data || []}
            currentUserId={currentUserId}
            leagueShortCode={shortCode}
            record={formatRecord(user2Record)}
          />
        </div>
      </div>
    </PageContainer>
  );
};

export default MatchPage;
