import { PageContainer, PageHeader } from '@/app/components/Layout'
import React from 'react'
import ScheduleWeek from './ScheduleWeek'
import { LeagueService } from '@/lib/services/league/leagues_service'
import { MatchupsService } from '@/lib/services/matchups/matchups_service'
import { MembersService } from '@/lib/services/league/members_service'
import { redirect } from 'next/navigation'

interface SchedulePageProps {
  params: Promise<{
    shortCode: string;
  }>;
}

const SchedulePage = async ({ params }: SchedulePageProps) => {
  const { shortCode } = await params;

  // Get league to obtain leagueId
  const league = await LeagueService.getLeagueByShortCode(shortCode);
  if (league.error || !league.data) {
    console.error(league.error);
    redirect("/");
  }
  const leagueId = league.data.id;

  // Fetch schedule data and members in parallel
  const [scheduleResult, membersResult] = await Promise.all([
    MatchupsService.getScheduleData(leagueId),
    MembersService.getAllLeagueMembers(leagueId),
  ]);

  if (scheduleResult.error) {
    console.error("Failed to fetch schedule data:", scheduleResult.error);
    // Still render the page, just with no weeks
  }
  const scheduleWeeks = scheduleResult.data || [];

  // Create lookup object from league_number to member id (plain object for serialization)
  const allMembers = membersResult.data || [];
  const leagueNumberToMemberIdMap: Record<string, string> = {};
  allMembers.forEach(m => {
    if (m.league_number !== null) {
      leagueNumberToMemberIdMap[m.league_number.toString()] = (m as any).id || "";
    }
  });

  return (
    <PageContainer>
      <PageHeader
        title={`${league.data.name || "League"}'s Schedule`}
        breadcrumb={{
          label: `${league.data.name || "League"} page`,
          href: `/league/${shortCode}`,
        }}
      />

      {scheduleWeeks.length === 0 ? (
        <div className="mt-6 mx-4">
          <div className="card bg-base-100 shadow-lg border border-base-300">
            <div className="card-body">
              <p className="text-center text-base-content/70">No schedule data available yet.</p>
            </div>
          </div>
        </div>
      ) : (
        scheduleWeeks.map((week) => (
          <div key={week.week_num} className="mt-6 mx-4">
            <ScheduleWeek
              week_num={week.week_num}
              matchups={week.matchups}
              shortCode={shortCode}
              leagueNumberToMemberIdMap={leagueNumberToMemberIdMap}
            />
          </div>
        ))
      )}
    </PageContainer>
  )
}

export default SchedulePage