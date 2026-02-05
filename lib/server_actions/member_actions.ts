"use server";

import { MemberRow } from "../types/members_types";
import { League, LeagueMember } from "../types";
import { MembersService } from "../services/league/members_service";
import { LeagueService } from "../services/league/leagues_service";
import { findByUserId } from "@/lib/database/queries/leagues_members_queries";
import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { requireAuth } from "../contexts/UserContext";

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

  let result = membersTable.data;
  const numberOfTeams = league.number_of_teams || 0;

  if (numberOfTeams && result.length < numberOfTeams) {
    // Create placeholder rows for missing slots
    const placeholderRows: MemberRow[] = [];
    const currentCount = result.length;
    for (let i = currentCount + 1; i <= numberOfTeams; i++) {
      placeholderRows.push({
        league_number: i, // Use sequential number for display
        team_icon: "",
        team_name: "",
        manager_name: "",
        status: "empty",
      });
    }

    // Combine members and placeholders, sort by display number
    result = [...result, ...placeholderRows].sort((a, b) => a.league_number - b.league_number);
  }

  return result;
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

  let result = membersTable.data;
  const numberOfTeams = league.number_of_teams || 0;

  if (numberOfTeams && result.length < numberOfTeams) {
    // Create placeholder rows for missing slots
    const placeholderRows: MemberRow[] = [];
    const currentCount = result.length;
    for (let i = currentCount + 1; i <= numberOfTeams; i++) {
      placeholderRows.push({
        league_number: i, // Use sequential number for display
        team_icon: "",
        team_name: "",
        manager_name: "",
        status: "empty",
      });
    }

    // Combine members and placeholders, sort by display number
    result = [...result, ...placeholderRows].sort((a, b) => a.league_number - b.league_number);
  }

  return result;
}

export async function getAllLeagueMembersAction(leagueId: string) {
  const result = await MembersService.getAllLeagueMembers(leagueId);

  if (result.error || !result.data) {
    throw new Error(result.error || "Failed to get all league members");
  }

  return result.data;
}

export async function updateTeamAction(
  prevState: { success: boolean; error?: string } | null,
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  try {
    const leagueId = formData.get("leagueId") as string;
    const teamId = formData.get("teamId") as string;
    const teamName = formData.get("teamName") as string;
    const teamLogo = formData.get("teamLogo") as string;

    if (!leagueId || !teamName) {
      return { success: false, error: "Missing required fields" };
    }

    // Get authenticated user
    const { user } = await requireAuth();
    if (!user) {
      return { success: false, error: "Authentication required" };
    }

    // Find member by user_id and league_id (league_number is no longer used)
    const memberResult = await findByUserId(user.id, leagueId);

    if (memberResult.error || !memberResult.data) {
      return { success: false, error: memberResult.error || "Team not found" };
    }

    // Update the member using user_id and league_id (more reliable than league_number)
    const supabase = await createClient();
    const { error } = await supabase
      .from(TABLES.LEAGUES_MEMBERS)
      .update({
        team_name: teamName,
        team_icon: teamLogo || null,
      })
      .eq("league_id", leagueId)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating team:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update team",
    };
  }
}

export async function deleteMemberAction(userId: string, leagueId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const leagueResult = await LeagueService.getLeague(leagueId);
    if (leagueResult.error || !leagueResult.data) {
      return { success: false, error: leagueResult.error || "League not found" };
    }
    if (leagueResult.data.draft_status === "completed") {
      return { success: false, error: "Members cannot be removed after the draft is completed" };
    }

    // First, check if the member is a commissioner - they cannot be deleted
    const memberResult = await MembersService.getLeagueMember(leagueId, userId);
    if (memberResult.error || !memberResult.data) {
      return { success: false, error: memberResult.error || "Member not found" };
    }

    if (memberResult.data.role === "commissioner") {
      return { success: false, error: "Cannot delete the commissioner from the league" };
    }

    const result = await MembersService.deleteMemberFromLeague(userId, leagueId);
    if (result.error) {
      return { success: false, error: result.error };
    }
    return { success: true };
  } catch (error) {
    console.error("Error deleting member:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete member",
    };
  }
}