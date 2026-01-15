import { PageContainer, PageHeader } from '@/app/components/Layout'
import Link from 'next/link'
import React from 'react'
import { LeagueService } from '@/lib/services/league/leagues_service'
import { MatchupsService } from '@/lib/services/matchups/matchups_service'
import { findByTeamId } from '@/lib/database/queries/leagues_members_queries'
import { redirect } from 'next/navigation'
import { getDefaultTeamIcon } from '@/lib/constants/assets'

interface TeamSchedulePageProps {
  params: Promise<{
    shortCode: string;
    teamId: string;
  }>;
}

interface WeekData {
  week_num: number;
  matchup_id: string | null;
  score: string;
  home: boolean;
  opponent: string;
  opponent_team_route: string | null;
  opponent_manager: string;
  opponent_record: string;
  opponent_icon: string | null;
}

// Helper function to generate a simple colored icon placeholder
const getTeamIconColor = (teamName: string): string => {
  const colors = ['#ef4444', '#10b981', '#8b5cf6', '#3b82f6', '#f59e0b', '#ec4899'];
  const hash = teamName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

// Helper function to format score
const formatScore = (score: string): string => {
  if (!score || score === '') return '';
  const parts = score.split('-');
  if (parts.length === 2) {
    return `${parseFloat(parts[0]).toFixed(1)}-${parseFloat(parts[1]).toFixed(1)}`;
  }
  return score;
}

const TeamSchedulePage = async ({ params }: TeamSchedulePageProps) => {
  const { shortCode, teamId } = await params;

  // Get league to obtain leagueId
  const league = await LeagueService.getLeagueByShortCode(shortCode);
  if (league.error || !league.data) {
    console.error(league.error);
    redirect("/");
  }
  const leagueId = league.data.id;

  // Find member by league_number (teamId)
  const memberResult = await findByTeamId(leagueId, teamId);
  if (memberResult.error || !memberResult.data) {
    console.error("Team not found:", memberResult.error);
    redirect(`/league/${shortCode}/schedule`);
  }
  const member = memberResult.data;
  const userId = member.user_id;

  // Fetch team schedule data
  const scheduleResult = await MatchupsService.getTeamScheduleData(leagueId, userId);
  if (scheduleResult.error) {
    console.error("Failed to fetch team schedule data:", scheduleResult.error);
  }
  const scheduleWeeks = scheduleResult.data || [];

  // Transform schedule data to team's perspective
  const teamSchedule: WeekData[] = [];
  const teamLeagueNumber = member.league_number?.toString() ?? null;
  
  scheduleWeeks.forEach(week => {
    week.matchups.forEach(matchup => {
      // Determine if this team is home or away by comparing league_number
      const isHome = matchup.home_team_route === teamLeagueNumber;
      const isAway = matchup.away_team_route === teamLeagueNumber;
      
      if (isHome || isAway) {
        const opponent = isHome ? matchup.away_team : matchup.home_team;
        const opponentManager = isHome ? matchup.away_manager : matchup.home_manager;
        const opponentRecord = isHome ? matchup.away_record : matchup.home_record;
        const opponentTeamRoute = isHome ? matchup.away_team_route : matchup.home_team_route;
        const opponentIcon = isHome ? matchup.away_team_icon : matchup.home_team_icon;
        
        // Format score from team's perspective
        const teamScore = isHome ? matchup.home_score : matchup.away_score;
        const opponentScore = isHome ? matchup.away_score : matchup.home_score;
        const score = teamScore > 0 || opponentScore > 0 
          ? `${teamScore.toFixed(1)}-${opponentScore.toFixed(1)}` 
          : "";

        teamSchedule.push({
          week_num: week.week_num,
          matchup_id: matchup.matchup_id,
          score,
          home: isHome,
          opponent,
          opponent_team_route: opponentTeamRoute,
          opponent_manager: opponentManager,
          opponent_record: opponentRecord,
          opponent_icon: opponentIcon,
        });
      }
    });
  });

  // Sort by week number
  teamSchedule.sort((a, b) => a.week_num - b.week_num);

  const teamName = member.team_name || `Team ${member.league_number || ''}`;

  return (
    <PageContainer>
      <PageHeader
        title={`${teamName}'s Schedule`}
        breadcrumb={{
          label: "League Schedule",
          href: `/league/${shortCode}/schedule`,
        }}
      />

      {teamSchedule.length === 0 ? (
        <div className="card bg-base-100 shadow-lg border border-base-300 mt-6 mx-4">
          <div className="card-body">
            <p className="text-center text-base-content/70">No schedule data available yet.</p>
          </div>
        </div>
      ) : (
        <div className="card bg-base-100 shadow-lg border border-base-300 mt-6 mx-4">
          <div className="card-body">
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full table-fixed">
                <thead>
                  <tr>
                    <th className="w-[25%]">WEEK</th>
                    <th className="w-[20%]">SCORE</th>
                    <th className="w-[35%]">OPPONENT</th>
                    <th className="w-[20%]">TEAM MANAGER(S)</th>
                  </tr>
                </thead>
                <tbody>
                  {teamSchedule.map((week) => (
                    <tr key={week.week_num}>
                      {/* Week Column */}
                      <td className="font-medium">
                        Week {week.week_num}
                      </td>

                      {/* Score Column */}
                      <td>
                        {week.score && week.matchup_id ? (
                          <Link
                            href={`/league/${shortCode}/match/${week.matchup_id}`}
                            className="link link-primary"
                          >
                            {formatScore(week.score)}
                          </Link>
                        ) : week.score ? (
                          <span>{formatScore(week.score)}</span>
                        ) : (
                          <span></span>
                        )}
                      </td>

                      {/* Opponent Column */}
                      <td>
                        <div className="flex items-center gap-3">
                          {/* @ symbol or empty space for alignment */}
                          <div className="w-4 flex items-center justify-center shrink-0">
                            {!week.home && (
                              <span className="text-base-content/70">@</span>
                            )}
                          </div>
                          {/* Team icon */}
                          {week.opponent_icon ? (
                            <img
                              src={week.opponent_icon}
                              alt={`${week.opponent} icon`}
                              className="w-6 h-6 object-contain shrink-0"
                            />
                          ) : (
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                              style={{ backgroundColor: getTeamIconColor(week.opponent) }}
                            >
                              <span className="text-white text-xs font-bold">T</span>
                            </div>
                          )}
                          {/* Team name and record */}
                          <div className="flex items-center gap-2">
                            {week.opponent_team_route ? (
                              <Link
                                href={`/league/${shortCode}/schedule/${week.opponent_team_route}`}
                                className="link link-primary font-medium"
                              >
                                {week.opponent}
                              </Link>
                            ) : (
                              <span className="font-medium">{week.opponent}</span>
                            )}
                            {week.opponent_record && (
                              <span className="text-base-content/70">
                                ({week.opponent_record})
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Team Manager Column */}
                      <td>
                        {week.opponent_manager || ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  )
}

export default TeamSchedulePage