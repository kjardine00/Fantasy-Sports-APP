import { Result, success, failure } from "@/lib/types";
import { Matchup } from "@/lib/database/type-aliases";
import { findByLeagueId, findById } from "@/lib/database/queries/matchups_queries";
import { findAll } from "@/lib/database/queries/leagues_members_queries";
import { findByAuthIds } from "@/lib/database/queries/profiles_queries";
import { LeagueMember, Profile } from "@/lib/types";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

// Emojis for logging : ❌ ✅ ⚠️ 💾

// UI-facing types for schedule page
export interface ScheduleMatchup {
  matchup_id: string;
  away_team: string;
  away_record: string;
  away_manager: string;
  away_score: number;
  away_team_icon: string | null;
  away_team_route: string | null; // leagues_members.id (member UUID) for URL routing
  home_team: string;
  home_record: string;
  home_manager: string;
  home_score: number;
  home_team_icon: string | null;
  home_team_route: string | null; // leagues_members.id (member UUID) for URL routing
  winner: string | null;
}

export interface ScheduleWeek {
  week_num: number;
  matchups: ScheduleMatchup[];
}

interface TeamInfo {
  member: LeagueMember | undefined;
  profile: Profile | undefined;
  record: { wins: number; losses: number; draws: number };
}

export interface MatchupDetails {
    matchup: Matchup;
    user1Member: LeagueMember | undefined;
    user1Profile: Profile | undefined;
    user1Record: { wins: number; losses: number; draws: number };
    user2Member: LeagueMember | undefined;
    user2Profile: Profile | undefined;
    user2Record: { wins: number; losses: number; draws: number };
}

export class MatchupService {
    static async getMatchups(leagueId: string): Promise<Result<Matchup[]>> {
        const result = await findByLeagueId(leagueId);
        if (result.error || !result.data) {
            return failure(result.error || "Failed to get matchups");
        }
        return success(result.data);
    }

    /**
     * Gets a single matchup by ID
     */
    static async getMatchupById(matchupId: string): Promise<Result<Matchup>> {
        const result = await findById(matchupId);
        if (result.error || !result.data) {
            return failure(result.error || "Failed to get matchup");
        }
        return success(result.data);
    }

    /**
     * Computes W-L-D for a user from league matchups.
     * Uses winner_id when set; otherwise uses user1_score/user2_score for ties.
     */
    static async getTeamRecord(
        leagueId: string,
        userId: string
    ): Promise<Result<{ wins: number; losses: number; draws: number }>> {
        const matchupsResult = await findByLeagueId(leagueId);
        if (matchupsResult.error || !matchupsResult.data) {
            return failure(matchupsResult.error || "Failed to get matchups");
        }
        const records = this.computeTeamRecordsFromMatchups(matchupsResult.data);
        const record = records.get(userId) ?? { wins: 0, losses: 0, draws: 0 };
        return success(record);
    }

    /**
     * Computes W-L-D for every user that appears in league matchups.
     * Use for rosters page so each team can show its record.
     */
    static async getAllTeamRecords(
        leagueId: string
    ): Promise<Result<Record<string, { wins: number; losses: number; draws: number }>>> {
        const matchupsResult = await findByLeagueId(leagueId);
        if (matchupsResult.error || !matchupsResult.data) {
            return failure(matchupsResult.error || "Failed to get matchups");
        }
        const map = this.computeTeamRecordsFromMatchups(matchupsResult.data);
        const record: Record<string, { wins: number; losses: number; draws: number }> = {};
        map.forEach((value, key) => {
            record[key] = value;
        });
        return success(record);
    }

    /**
     * Derives W-L-D for each user from matchups (winner_id, or user1_score/user2_score when tied).
     */
    private static computeTeamRecordsFromMatchups(
        matchups: Matchup[]
    ): Map<string, { wins: number; losses: number; draws: number }> {
        const userIds = new Set<string>();
        matchups.forEach((m) => {
            userIds.add(m.user1_id);
            if (m.user2_id) userIds.add(m.user2_id);
        });
        const teamRecords = new Map<string, { wins: number; losses: number; draws: number }>();
        userIds.forEach((id) => teamRecords.set(id, { wins: 0, losses: 0, draws: 0 }));

        matchups.forEach((matchup) => {
            const user1Record = teamRecords.get(matchup.user1_id)!;
            if (!matchup.user2_id) return;
            const user2Record = teamRecords.get(matchup.user2_id)!;

            if (matchup.winner_id) {
                if (matchup.winner_id === matchup.user1_id) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.winner_id === matchup.user2_id) {
                    user1Record.losses++;
                    user2Record.wins++;
                }
            } else if (
                matchup.user1_score !== null &&
                matchup.user2_score !== null
            ) {
                if (matchup.user1_score > matchup.user2_score) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.user1_score < matchup.user2_score) {
                    user1Record.losses++;
                    user2Record.wins++;
                } else {
                    user1Record.draws++;
                    user2Record.draws++;
                }
            }
        });

        return teamRecords;
    }

    /**
     * Gets detailed matchup information including team members, profiles, and records
     */
    static async getMatchupDetails(matchupId: string): Promise<Result<MatchupDetails>> {
        // Get the matchup
        const matchupResult = await findById(matchupId);
        if (matchupResult.error || !matchupResult.data) {
            return failure(matchupResult.error || "Failed to get matchup");
        }
        const matchup = matchupResult.data;

        // Get all matchups for the league to calculate records
        const allMatchupsResult = await findByLeagueId(matchup.league_id);
        if (allMatchupsResult.error || !allMatchupsResult.data) {
            return failure(allMatchupsResult.error || "Failed to get matchups for record calculation");
        }
        const allMatchups = allMatchupsResult.data;

        // Get all league members
        const membersResult = await findAll(matchup.league_id);
        if (membersResult.error || !membersResult.data) {
            return failure(membersResult.error || "Failed to get league members");
        }
        const allMembers = membersResult.data;

        // Get profiles for both users
        const userIds = [matchup.user1_id, matchup.user2_id].filter((id): id is string => id !== null);
        const profilesResult = await findByAuthIds(userIds);
        if (profilesResult.error || !profilesResult.data) {
            return failure(profilesResult.error || "Failed to get profiles");
        }
        const profiles = profilesResult.data;
        const profilesMap = new Map<string, Profile>();
        profiles.forEach(profile => {
            profilesMap.set(profile.auth_id, profile);
        });

        // Find members for both users
        const user1Member = allMembers.find(m => m.user_id === matchup.user1_id);
        const user2Member = allMembers.find(m => m.user_id === matchup.user2_id);

        // Calculate records for both users using the existing buildLookupMaps logic
        const { teamRecords } = await this.buildLookupMaps(matchup.league_id, allMatchups);
        const user1Record = teamRecords.get(matchup.user1_id) || { wins: 0, losses: 0, draws: 0 };
        const user2Record = matchup.user2_id ? (teamRecords.get(matchup.user2_id) || { wins: 0, losses: 0, draws: 0 }) : { wins: 0, losses: 0, draws: 0 };

        return success({
            matchup,
            user1Member,
            user1Profile: profilesMap.get(matchup.user1_id),
            user1Record,
            user2Member,
            user2Profile: matchup.user2_id ? profilesMap.get(matchup.user2_id) : undefined,
            user2Record,
        });
    }

    /**
     * Gets schedule data for a league, grouped by week, with all team and manager information
     */
    static async getScheduleData(leagueId: string): Promise<Result<ScheduleWeek[]>> {
        const matchupsResult = await findByLeagueId(leagueId);
        if (matchupsResult.error || !matchupsResult.data) {
            return failure(matchupsResult.error || "Failed to get matchups");
        }
        const matchups = matchupsResult.data;

        if (matchups.length === 0) {
            return success([]);
        }

        // Build lookup maps
        const { membersMap, profilesMap, teamRecords } = await this.buildLookupMaps(leagueId, matchups);

        // Transform matchups to schedule format
        const weeksMap = new Map<number, ScheduleMatchup[]>();
        matchups.forEach(matchup => {
            const scheduleMatchup = this.transformMatchup(
                matchup,
                membersMap,
                profilesMap,
                teamRecords
            );
            
            if (!weeksMap.has(matchup.week_number)) {
                weeksMap.set(matchup.week_number, []);
            }
            weeksMap.get(matchup.week_number)!.push(scheduleMatchup);
        });

        // Convert to array format sorted by week number
        const scheduleWeeks: ScheduleWeek[] = Array.from(weeksMap.entries())
            .sort(([weekA], [weekB]) => weekA - weekB)
            .map(([week_num, matchups]) => ({
                week_num,
                matchups,
            }));

        return success(scheduleWeeks);
    }

    /**
     * Gets schedule data for a specific team/user, showing all their matchups
     */
    static async getTeamScheduleData(leagueId: string, userId: string): Promise<Result<ScheduleWeek[]>> {
        const matchupsResult = await findByLeagueId(leagueId);
        if (matchupsResult.error || !matchupsResult.data) {
            return failure(matchupsResult.error || "Failed to get matchups");
        }

        // Filter matchups to only those involving this user
        const teamMatchups = matchupsResult.data.filter(
            m => m.user1_id === userId || m.user2_id === userId
        );

        if (teamMatchups.length === 0) {
            return success([]);
        }

        // Build lookup maps (use all matchups for accurate records)
        const { membersMap, profilesMap, teamRecords } = await this.buildLookupMaps(leagueId, matchupsResult.data);

        // Transform only the team's matchups
        const weeksMap = new Map<number, ScheduleMatchup[]>();
        teamMatchups.forEach(matchup => {
            const scheduleMatchup = this.transformMatchup(
                matchup,
                membersMap,
                profilesMap,
                teamRecords
            );
            
            if (!weeksMap.has(matchup.week_number)) {
                weeksMap.set(matchup.week_number, []);
            }
            weeksMap.get(matchup.week_number)!.push(scheduleMatchup);
        });

        const scheduleWeeks: ScheduleWeek[] = Array.from(weeksMap.entries())
            .sort(([weekA], [weekB]) => weekA - weekB)
            .map(([week_num, matchups]) => ({
                week_num,
                matchups,
            }));

        return success(scheduleWeeks);
    }

    /**
     * Builds lookup maps for members, profiles, and calculates team records
     */
    private static async buildLookupMaps(
        leagueId: string,
        matchups: Matchup[]
    ): Promise<{
        membersMap: Map<string, LeagueMember>;
        profilesMap: Map<string, Profile>;
        teamRecords: Map<string, { wins: number; losses: number; draws: number }>;
    }> {
        // Get unique user IDs from matchups
        const userIds = new Set<string>();
        matchups.forEach(m => {
            userIds.add(m.user1_id);
            if (m.user2_id) {
                userIds.add(m.user2_id);
            }
        });

        // Fetch all league members
        const membersResult = await findAll(leagueId);
        if (membersResult.error || !membersResult.data) {
            throw new Error(membersResult.error || "Failed to get league members");
        }
        const allMembers = membersResult.data;
        
        const membersMap = new Map<string, LeagueMember>();
        allMembers.forEach(member => {
            if (userIds.has(member.user_id)) {
                membersMap.set(member.user_id, member);
            }
        });

        // Fetch all profiles
        const profilesResult = await findByAuthIds(Array.from(userIds));
        if (profilesResult.error || !profilesResult.data) {
            throw new Error(profilesResult.error || "Failed to get profiles");
        }
        const profiles = profilesResult.data;
        
        const profilesMap = new Map<string, Profile>();
        profiles.forEach(profile => {
            profilesMap.set(profile.auth_id, profile);
        });

        // Calculate records (W-L-D) for each team
        const teamRecords = new Map<string, { wins: number; losses: number; draws: number }>();
        userIds.forEach(userId => {
            teamRecords.set(userId, { wins: 0, losses: 0, draws: 0 });
        });

        matchups.forEach(matchup => {
            const user1Record = teamRecords.get(matchup.user1_id)!;
            if (!matchup.user2_id) {
                return; // Skip matchups without a second user
            }
            const user2Record = teamRecords.get(matchup.user2_id)!;
            
            if (matchup.winner_id) {
                if (matchup.winner_id === matchup.user1_id) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.winner_id === matchup.user2_id) {
                    user1Record.losses++;
                    user2Record.wins++;
                }
            } else if (matchup.user1_score !== null && matchup.user2_score !== null) {
                if (matchup.user1_score > matchup.user2_score) {
                    user1Record.wins++;
                    user2Record.losses++;
                } else if (matchup.user1_score < matchup.user2_score) {
                    user1Record.losses++;
                    user2Record.wins++;
                } else {
                    user1Record.draws++;
                    user2Record.draws++;
                }
            }
        });

        return { membersMap, profilesMap, teamRecords };
    }

    /**
     * Transforms a matchup to ScheduleMatchup format
     */
    private static transformMatchup(
        matchup: Matchup,
        membersMap: Map<string, LeagueMember>,
        profilesMap: Map<string, Profile>,
        teamRecords: Map<string, { wins: number; losses: number; draws: number }>
    ): ScheduleMatchup {
        const user1Member = membersMap.get(matchup.user1_id);
        const user2Member = matchup.user2_id ? membersMap.get(matchup.user2_id) : undefined;
        const user1Profile = profilesMap.get(matchup.user1_id);
        const user2Profile = matchup.user2_id ? profilesMap.get(matchup.user2_id) : undefined;
        
        const user1Record = teamRecords.get(matchup.user1_id)!;
        const user2Record = matchup.user2_id ? (teamRecords.get(matchup.user2_id) || { wins: 0, losses: 0, draws: 0 }) : { wins: 0, losses: 0, draws: 0 };
        
        // user1 is away, user2 is home
        const awayTeam = user1Member?.team_name || `Team ${user1Member?.league_number || ''}`;
        const homeTeam = user2Member?.team_name || `Team ${user2Member?.league_number || ''}`;
        
        const awayRecord = `${user1Record.wins}-${user1Record.losses}${user1Record.draws > 0 ? `-${user1Record.draws}` : ''}`;
        const homeRecord = `${user2Record.wins}-${user2Record.losses}${user2Record.draws > 0 ? `-${user2Record.draws}` : ''}`;
        
        const awayManager = user1Profile?.name || "Unknown";
        const homeManager = user2Profile?.name || "Unknown";
        
        const awayScore = matchup.user1_score ?? 0;
        const homeScore = matchup.user2_score ?? 0;
        
        const awayTeamIcon = user1Member?.team_icon || 
            (user1Member?.league_number ? getDefaultTeamIcon(user1Member.league_number) : null);
        const homeTeamIcon = user2Member?.team_icon || 
            (user2Member?.league_number ? getDefaultTeamIcon(user2Member.league_number) : null);

        return {
            matchup_id: matchup.id,
            away_team: awayTeam,
            away_record: awayRecord,
            away_manager: awayManager,
            away_score: awayScore,
            away_team_icon: awayTeamIcon,
            away_team_route: user1Member?.id ?? null,
            home_team: homeTeam,
            home_record: homeRecord,
            home_manager: homeManager,
            home_score: homeScore,
            home_team_icon: homeTeamIcon,
            home_team_route: user2Member?.id ?? null,
            winner: matchup.winner_id,
        };
    }
}
