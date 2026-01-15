import React from 'react'
import Link from 'next/link'

interface Matchup {
  away_team: string;
  away_record: string;
  away_manager: string;
  away_score: number;
  home_team: string;
  home_record: string;
  home_manager: string;
  home_score: number;
  winner: string | null;
}

interface ScheduleWeekProps {
  week_num: number;
  matchups: Matchup[];
  shortCode: string;
}

// Helper function to generate a simple colored icon placeholder
// In a real implementation, you'd get this from team data
const getTeamIconColor = (teamName: string): string => {
  const colors = ['#ef4444', '#10b981', '#8b5cf6', '#3b82f6', '#f59e0b', '#ec4899'];
  const hash = teamName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

const ScheduleWeek: React.FC<ScheduleWeekProps> = ({ week_num, matchups, shortCode }) => {
  return (
    <div className="card bg-base-100 shadow-lg border border-base-300">
      <div className="card-body">
        {/* Header Section */}
        <div className="card-title">
        <div className="w-1 h-8 bg-linear-to-b from-primary to-secondary rounded-full"></div>
          <h2 className="text-3xl font-bold">Week {week_num}</h2>
        </div>

        {/* Schedule Table */}
        <div className="overflow-x-auto">
          <table className="table table-zebra w-full">
            <thead>
              <tr>
                <th>AWAY TEAM</th>
                <th>TEAM MANAGER(S)</th>
                <th className="text-center">SCORE</th>
                <th className="w-12"></th>
                <th className="text-center">SCORE</th>
                <th className="text-right">TEAM MANAGER(S)</th>
                <th className="text-right">HOME TEAM</th>
              </tr>
            </thead>
            <tbody>
              {matchups.map((matchup, index) => (
                <tr key={index}>
                  {/* Away Team */}
                  <td>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: getTeamIconColor(matchup.away_team) }}
                      >
                        <span className="text-white text-xs font-bold">T</span>
                      </div>
                      <Link
                        href={`/league/${shortCode}/schedule/${matchup.away_team}`}
                        className="link link-primary font-medium"
                      >
                        {matchup.away_team}
                      </Link>
                      <span className="text-base-content/70">({matchup.away_record})</span>
                    </div>
                  </td>

                  {/* Away Manager */}
                  <td>{matchup.away_manager}</td>

                  {/* Away Score */}
                  <td className="text-center">
                    <span className="font-semibold">
                      {matchup.away_score.toFixed(1)}
                    </span>
                  </td>

                  {/* VS Badge */}
                  <td className="text-center">
                    <span className="badge badge-sm badge-outline">VS</span>
                  </td>

                  {/* Home Score */}
                  <td className="text-center">
                    <span className="font-semibold">
                      {matchup.home_score.toFixed(1)}
                    </span>
                  </td>

                  {/* Home Manager */}
                  <td className="text-right">{matchup.home_manager}</td>

                  {/* Home Team */}
                  <td className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-base-content/70">({matchup.home_record})</span>
                      <Link
                        href={`/league/${shortCode}/schedule/${matchup.home_team}`}
                        className="link link-primary font-medium"
                      >
                        {matchup.home_team}
                      </Link>
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: getTeamIconColor(matchup.home_team) }}
                      >
                        <span className="text-white text-xs font-bold">T</span>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default ScheduleWeek
