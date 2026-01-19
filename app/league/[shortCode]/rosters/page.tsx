import React from "react";
import { redirect } from "next/navigation";
import RosterCard from "../../components/RosterCard";
import { LeagueService } from "@/lib/services/league/leagues_service";
import { MembersService } from "@/lib/services/league/members_service";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { TeamService } from "@/lib/services/team/team_service";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import { requireAuth } from "@/lib/contexts/UserContext";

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

  const [membersResult, weekResult] = await Promise.all([
    MembersService.getAllLeagueMembers(league.id!),
    TeamService.getWeek(),
  ]);

  if (membersResult.error || !membersResult.data) {
    console.error(membersResult.error);
  }

  if (weekResult.error || !weekResult.data) {
    console.error(weekResult.error);
  }

  const members = membersResult.data || [];
  const weekNumber = weekResult.data?.week_number ?? 1;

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

  // Map rosters to their respective members
  const rostersByUserId = new Map<string, RosterDisplayPlayer[]>();
  
  rosterResults.forEach((rosterResult, index) => {
    if (rosterResult.data) {
      const userId = sortedMembers[index].user_id!;
      rostersByUserId.set(userId, rosterResult.data);
    }
  });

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

      <div className="flex flex-wrap gap-4 px-6 pb-6 mt-4">
        {sortedMembers.map((member) => {
          const roster = rostersByUserId.get(member.user_id!) || [];
          return (
            <div
              key={member.user_id}
              className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
            >
              <RosterCard
                member={member}
                roster={roster}
                currentUserId={currentUserId}
                leagueShortCode={shortCode}
              />
            </div>
          );
        })}
      </div>
    </PageContainer>
  );
};

export default RostersPage;
