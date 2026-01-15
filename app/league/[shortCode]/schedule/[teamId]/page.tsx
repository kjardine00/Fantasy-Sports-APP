import { PageContainer, PageHeader } from '@/app/components/Layout'
import Link from 'next/link'
import React from 'react'

interface TeamSchedulePageProps {
  params: Promise<{
    shortCode: string;
    teamId: string;
  }>;
}

interface TeamSchedule {
  week : weekData[]
}

interface weekData {
  week_num: number;
  score: string;
  home: boolean;
  opponent: string;
  opponent_manager: string;
  opponent_record?: string;
}

// Helper function to generate a simple colored icon placeholder
// In a real implementation, you'd get this from team data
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

const placeholderTeamSchedule: TeamSchedule = {
  week: [
    {
      week_num: 1,
      score: "0-0",
      home: true,
      opponent: "Kyle's Deluxe Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    }, 
    {
      week_num: 2,
      score: "",
      home: false,
      opponent: "Team 4",
      opponent_manager: "",
      opponent_record: "0-0-0",
    },
    {
      week_num: 3,
      score: "",
      home: false,
      opponent: "Kyle's Tenacious Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 4,
      score: "",
      home: true,
      opponent: "Team 4",
      opponent_manager: "",
      opponent_record: "0-0-0",
    },
    {
      week_num: 5,
      score: "",
      home: false,
      opponent: "Kyle's Deluxe Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 6,
      score: "",
      home: true,
      opponent: "Kyle's Tenacious Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 7,
      score: "",
      home: false,
      opponent: "Team 4",
      opponent_manager: "",
      opponent_record: "0-0-0",
    },
    {
      week_num: 8,
      score: "",
      home: true,
      opponent: "Kyle's Deluxe Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 9,
      score: "",
      home: false,
      opponent: "Kyle's Tenacious Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 10,
      score: "",
      home: true,
      opponent: "Team 4",
      opponent_manager: "",
      opponent_record: "0-0-0",
    },
    {
      week_num: 11,
      score: "",
      home: false,
      opponent: "Kyle's Deluxe Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 12,
      score: "",
      home: true,
      opponent: "Kyle's Tenacious Team",
      opponent_manager: "Kyle Jardine",
      opponent_record: "0-0-0",
    },
    {
      week_num: 13,
      score: "",
      home: false,
      opponent: "Team 4",
      opponent_manager: "",
      opponent_record: "0-0-0",
    }
  ]
}

const TeamSchedulePage = async ({ params }: TeamSchedulePageProps) => {
  const { shortCode, teamId } = await params;

  return (
    <PageContainer>
      <PageHeader
        title="2025 Season Schedule"
        breadcrumb={{
          label: "Schedule",
          href: `/league/${shortCode}/schedule`,
        }}
      />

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
                {placeholderTeamSchedule.week.map((week) => (
                  <tr key={week.week_num}>
                    {/* Week Column */}
                    <td className="font-medium">
                      Week {week.week_num}
                    </td>

                    {/* Score Column */}
                    <td>
                      {week.score ? (
                        <Link
                          href={`/league/${shortCode}/schedule/${teamId}/week/${week.week_num}`}
                          className="link link-primary"
                        >
                          {formatScore(week.score)}
                        </Link>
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
                        {/* Team icon with fixed width for alignment */}
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: getTeamIconColor(week.opponent) }}
                        >
                          <span className="text-white text-xs font-bold">T</span>
                        </div>
                        {/* Team name and record */}
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/league/${shortCode}/schedule/${week.opponent}`}
                            className={`link font-medium ${
                              week.opponent === "Team 4" 
                                ? "link-error" 
                                : "link-primary"
                            }`}
                          >
                            {week.opponent}
                          </Link>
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
    </PageContainer>
  )
}

export default TeamSchedulePage