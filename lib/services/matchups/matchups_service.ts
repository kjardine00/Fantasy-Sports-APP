import { Result, success, failure } from "@/lib/types";
import { Matchup } from "@/lib/database/type-aliases";
import { findByLeagueId } from "@/lib/database/queries/matchups_queries";
import { findAll } from "@/lib/database/queries/leagues_members_queries";
import { findByAuthIds } from "@/lib/database/queries/profiles_queries";
import { LeagueMember, Profile } from "@/lib/types";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

// Emojis for logging : ❌ ✅ ⚠️ 💾

// UI-facing types for schedule page
export interface ScheduleMatchup {
  away_team: string;
  away_record: string;
  away_manager: string;
  away_score: number;
  away_team_icon: string | null;
  home_team: string;
  home_record: string;
  home_manager: string;
  home_score: number;
  home_team_icon: string | null;
  winner: string | null;
}

export interface ScheduleWeek {
  week_num: number;
  matchups: ScheduleMatchup[];
}

export class MatchupsService {
    static async getMatchups(leagueId: string): Promise<Result<Matchup[]>> {
        const result = await findByLeagueId(leagueId);
        if (result.error || !result.data) {
            return failure(result.error || "Failed to get matchups");
        }
        return success(result.data);
    }

    /**
     * Gets schedule data for a league, grouped by week, with all team and manager information
     */
    static async getScheduleData(leagueId: string): Promise<Result<ScheduleWeek[]>> {
        // 1. Fetch all matchups for the league
        const matchupsResult = await findByLeagueId(leagueId);
        if (matchupsResult.error || !matchupsResult.data) {
            return failure(matchupsResult.error || "Failed to get matchups");
        }
        const matchups = matchupsResult.data;

        if (matchups.length === 0) {
            return success([]);
        }

        // 2. Get unique user IDs from matchups
        const userIds = new Set<string>();
        matchups.forEach(m => {
            userIds.add(m.user1_id);
            userIds.add(m.user2_id);
        });

        // 3. Fetch all league members for these users
        const membersResult = await findAll(leagueId);
        if (membersResult.error || !membersResult.data) {
            return failure(membersResult.error || "Failed to get league members");
        }
        const allMembers = membersResult.data;
        
        // Create a map of user_id -> LeagueMember for quick lookup
        const membersMap = new Map<string, LeagueMember>();
        allMembers.forEach(member => {
            if (userIds.has(member.user_id)) {
                membersMap.set(member.user_id, member);
            }
        });

        // 4. Fetch all profiles for these users
        const profilesResult = await findByAuthIds(Array.from(userIds));
        if (profilesResult.error || !profilesResult.data) {
            return failure(profilesResult.error || "Failed to get profiles");
        }
        const profiles = profilesResult.data;
        
        // Create a map of auth_id -> Profile for quick lookup
        const profilesMap = new Map<string, Profile>();
        profiles.forEach(profile => {
            profilesMap.set(profile.auth_id, profile);
        });

        // 5. Calculate records (W-L-D) for each team
        const teamRecords = new Map<string, { wins: number; losses: number; draws: number }>();
        
        // Initialize all teams with 0-0-0
        userIds.forEach(userId => {
            teamRecords.set(userId, { wins: 0, losses: 0, draws: 0 });
        });

        // Calculate records from matchups
        matchups.forEach(matchup => {
            const user1Record = teamRecords.get(matchup.user1_id)!;
            const user2Record = teamRecords.get(matchup.user2_id)!;
            
            // If winner_id is set, use that
            if (matchup.winner_id) {
                if (matchup.winner_id === matchup.user1_id) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.winner_id === matchup.user2_id) {
                    user1Record.losses++;
                    user2Record.wins++;
                }
            } else if (matchup.user1_score !== null && matchup.user2_score !== null) {
                // If scores are set but no winner, determine from scores
                // Note: 0 is a valid score, so we only check for null
                if (matchup.user1_score > matchup.user2_score) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.user1_score < matchup.user2_score) {
                    user1Record.losses++;
                    user2Record.wins++;
                } else {
                    // Tie (scores are equal)
                    user1Record.draws++;
                    user2Record.draws++;
                }
            }
            // If both scores are null and no winner_id, don't count this matchup in records
        });

        // 6. Group matchups by week and transform to UI format
        const weeksMap = new Map<number, ScheduleMatchup[]>();
        
        matchups.forEach(matchup => {
            const user1Member = membersMap.get(matchup.user1_id);
            const user2Member = membersMap.get(matchup.user2_id);
            const user1Profile = profilesMap.get(matchup.user1_id);
            const user2Profile = profilesMap.get(matchup.user2_id);
            
            const user1Record = teamRecords.get(matchup.user1_id)!;
            const user2Record = teamRecords.get(matchup.user2_id)!;
            
            // Determine which team is home and which is away
            // For now, we'll use user1 as away and user2 as home
            // You may want to add a home_team_id field to matchups table in the future
            const awayTeam = user1Member?.team_name || `Team ${user1Member?.league_number || ''}`;
            const homeTeam = user2Member?.team_name || `Team ${user2Member?.league_number || ''}`;
            
            const awayRecord = `${user1Record.wins}-${user1Record.losses}${user1Record.draws > 0 ? `-${user1Record.draws}` : ''}`;
            const homeRecord = `${user2Record.wins}-${user2Record.losses}${user2Record.draws > 0 ? `-${user2Record.draws}` : ''}`;
            
            const awayManager = user1Profile?.name || "Unknown";
            const homeManager = user2Profile?.name || "Unknown";
            
            const awayScore = matchup.user1_score ?? 0;
            const homeScore = matchup.user2_score ?? 0;
            
            // Get team icons, using default icon based on league_number if team_icon is not set
            const awayTeamIcon = user1Member?.team_icon || 
                (user1Member?.league_number ? getDefaultTeamIcon(user1Member.league_number) : null);
            const homeTeamIcon = user2Member?.team_icon || 
                (user2Member?.league_number ? getDefaultTeamIcon(user2Member.league_number) : null);
            
            const scheduleMatchup: ScheduleMatchup = {
                away_team: awayTeam,
                away_record: awayRecord,
                away_manager: awayManager,
                away_score: awayScore,
                away_team_icon: awayTeamIcon,
                home_team: homeTeam,
                home_record: homeRecord,
                home_manager: homeManager,
                home_score: homeScore,
                home_team_icon: homeTeamIcon,
                winner: matchup.winner_id,
            };
            
            if (!weeksMap.has(matchup.week_number)) {
                weeksMap.set(matchup.week_number, []);
            }
            weeksMap.get(matchup.week_number)!.push(scheduleMatchup);
        });

        // 7. Convert to array format sorted by week number
        const scheduleWeeks: ScheduleWeek[] = Array.from(weeksMap.entries())
            .sort(([weekA], [weekB]) => weekA - weekB)
            .map(([week_num, matchups]) => ({
                week_num,
                matchups,
            }));

        return success(scheduleWeeks);
    }
}