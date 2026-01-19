import React from 'react'
import Link from 'next/link'

interface Matchup {
  matchup_id: string;
  away_team: string;
  away_record: string;
  away_manager: string;
  away_score: number;
  away_team_icon: string | null;
  away_team_route: string | null;
  home_team: string;
  home_record: string;
  home_manager: string;
  home_score: number;
  home_team_icon: string | null;
  home_team_route: string | null;
  winner: string | null;
}

interface ScheduleWeekProps {
  week_num: number;
  matchups: Matchup[];
  shortCode: string;
  leagueNumberToMemberIdMap?: Record<string, string>;
}

const ScheduleWeek: React.FC<ScheduleWeekProps> = ({ week_num, matchups, shortCode, leagueNumberToMemberIdMap }) => {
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
                <th>TEAM MANAGER</th>
                <th className="text-center">SCORE</th>
                <th className="w-12"></th>
                <th className="text-center">SCORE</th>
                <th className="text-right">TEAM MANAGER</th>
                <th className="text-right">HOME TEAM</th>
              </tr>
            </thead>
            <tbody>
              {matchups.map((matchup, index) => (
                <tr key={index}>
                  {/* Away Team */}
                  <td>
                    <div className="flex items-center gap-2">
                      {matchup.away_team_icon ? (
                        <img
                          src={matchup.away_team_icon}
                          alt={`${matchup.away_team} icon`}
                          className="w-12 h-12 object-contain"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-base-300 flex items-center justify-center">
                          <span className="text-base-content/50 text-xs font-bold">T</span>
                        </div>
                      )}
                      {(() => {
                        const teamRoute = matchup.away_team_route;
                        const memberId = teamRoute && leagueNumberToMemberIdMap ? leagueNumberToMemberIdMap[teamRoute] : null;
                        const href = memberId 
                          ? `/league/${shortCode}/schedule/${memberId}`
                          : teamRoute 
                            ? `/league/${shortCode}/schedule/${teamRoute}`
                            : '#';
                        return (
                          <Link
                            href={href}
                            className="link link-primary font-medium"
                          >
                            {matchup.away_team}
                          </Link>
                        );
                      })()}
                      <span className="text-base-content/70">({matchup.away_record})</span>
                    </div>
                  </td>

                  {/* Away Manager */}
                  <td>{matchup.away_manager}</td>

                  {/* Away Score */}
                  <td className="text-center">
                    {matchup.matchup_id ? (
                      <Link
                        href={`/league/${shortCode}/match/${matchup.matchup_id}`}
                        className="link link-primary font-semibold"
                      >
                        {matchup.away_score.toFixed(1)}
                      </Link>
                    ) : (
                      <span className="font-semibold">
                        {matchup.away_score.toFixed(1)}
                      </span>
                    )}
                  </td>

                  {/* VS Badge */}
                  <td className="text-center">
                    {matchup.matchup_id ? (
                      <Link
                        href={`/league/${shortCode}/match/${matchup.matchup_id}`}
                        className="badge badge-sm badge-outline hover:badge-primary cursor-pointer"
                      >
                        VS
                      </Link>
                    ) : (
                      <span className="badge badge-sm badge-outline">VS</span>
                    )}
                  </td>

                  {/* Home Score */}
                  <td className="text-center">
                    {matchup.matchup_id ? (
                      <Link
                        href={`/league/${shortCode}/match/${matchup.matchup_id}`}
                        className="link link-primary font-semibold"
                      >
                        {matchup.home_score.toFixed(1)}
                      </Link>
                    ) : (
                      <span className="font-semibold">
                        {matchup.home_score.toFixed(1)}
                      </span>
                    )}
                  </td>

                  {/* Home Manager */}
                  <td className="text-right">{matchup.home_manager}</td>

                  {/* Home Team */}
                  <td className="text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <span className="text-base-content/70">({matchup.home_record})</span>
                      {(() => {
                        const teamRoute = matchup.home_team_route;
                        const memberId = teamRoute && leagueNumberToMemberIdMap ? leagueNumberToMemberIdMap[teamRoute] : null;
                        const href = memberId 
                          ? `/league/${shortCode}/schedule/${memberId}`
                          : teamRoute 
                            ? `/league/${shortCode}/schedule/${teamRoute}`
                            : '#';
                        return (
                          <Link
                            href={href}
                            className="link link-primary font-medium"
                          >
                            {matchup.home_team}
                          </Link>
                        );
                      })()}
                      {matchup.home_team_icon ? (
                        <img
                          src={matchup.home_team_icon}
                          alt={`${matchup.home_team} icon`}
                          className="w-12 h-12 object-contain"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-base-300 flex items-center justify-center">
                          <span className="text-base-content/50 text-xs font-bold">T</span>
                        </div>
                      )}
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
