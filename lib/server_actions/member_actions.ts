"use server";

import { MemberRow } from "../types/members_types";
import { League, LeagueMember } from "../types/database_types";
import { MembersService } from "../services/league/members_service";

/**
 * Get members table data using already-fetched members (optimized version)
 * Use this when allMembers is already available from context
 */
export async function getMembersTableDataFromMembers(
    leagueId: string, 
    league: League, 
    allMembers: LeagueMember[]
): Promise<MemberRow[]> {
    const membersTable = await MembersService.getMembersTable(leagueId, league, allMembers);
    if (membersTable.error || !membersTable.data) {
        console.error(membersTable.error);
        throw new Error(membersTable.error || "Failed to get members table");
    }

    if (league.settings?.numberOfTeams && membersTable.data.length < league.settings.numberOfTeams) {
        // Fill in the blanks and sort - TODO: implement placeholder logic
    }
    
    return membersTable.data;
}

/**
 * Get members table data (fetches members if not available)
 * Use this only when allMembers is not available from context
 */
export async function getMembersTableData(leagueId: string, league: League, userId: string): Promise<MemberRow[]> {
    const allMembersResult = await MembersService.getAllLeagueMembers(leagueId);
    if (allMembersResult.error || !allMembersResult.data) {
        console.error(allMembersResult.error);
        throw new Error(allMembersResult.error || "Failed to get league members");
    }

    const membersTable = await MembersService.getMembersTable(leagueId, league, allMembersResult.data);
    if (membersTable.error || !membersTable.data) {
        console.error(membersTable.error);
        throw new Error(membersTable.error || "Failed to get members table");
    }

    if (league.settings?.numberOfTeams && membersTable.data.length < league.settings.numberOfTeams) {
        // Fill in the blanks and sort - TODO: implement placeholder logic
    }
    
    return membersTable.data;
}

export async function getAllLeagueMembersAction(leagueId: string) {
    const result = await MembersService.getAllLeagueMembers(leagueId);

    if (result.error || !result.data) {
        throw new Error(result.error || "Failed to get all league members");
    }

    return result.data;
}