import { Result } from "@/lib/types"

import { requireAuth } from "../contexts/UserContext";
import { SettingsFormState } from "@/lib/types/settings_types";
import { LeagueActionError, LeagueActionResult } from "@/lib/types/error_types";
import { League, Invite, LeagueSettings } from "@/lib/types";
import { LeagueService } from "../services/league/leagues_service";
import { InviteService } from "../services/invite/invite_service";
import { SettingsService } from "../services/league/settings_service";
import { MembersService } from "../services/league/members_service";
import { getRecentActivityForLeague } from "../services/league/recent_activity_service";
import type { RecentActivityItem } from "@/lib/types/recent_activity_types";
import { prepareJoinableLeagueAfterJoin } from "@/lib/local-db/prepare-joinable-join";

export async function fetchLeagueSettingsAction(leagueId: string): Promise<SettingsFormState> {
  const settings: Result<SettingsFormState> = await SettingsService.getLeagueSettings(leagueId);

  if (settings.error || !settings.data) {
    console.error(settings.error || "Leagues Settings not Found");
    throw new Error(settings.error || "Leagues Settings not Found");
  }

  return settings.data;
}

export async function createLeagueAction(formData: FormData): Promise<LeagueActionResult<{ league: League; genericInvite: Invite }>> {
  // 1. Require Auth
  let user
  try {
    const { user: userResult } = await requireAuth();
    user = userResult;
  } catch (error) {
    console.error("league_actions:User not logged in");
    return { 
      success: false, 
      error: "User not logged in", 
      errorCode: "AUTH_REQUIRED" 
    };
  }

  const name = formData.get("name") as string;
  const numTeams: number = parseInt(formData.get("numberOfTeams") as string, 10);
  const isPublic = formData.get("isPublic") as string === "Yes";

  const newLeague = {
    name: name,
    number_of_teams: numTeams,
    is_public: isPublic,
  };

  const newLeagueResult = await LeagueService.createLeague(user.id, newLeague);
  if (newLeagueResult.error || !newLeagueResult.data) {
    console.error("Failed to create league: ", newLeagueResult.error);
    return { 
      success: false, 
      error: newLeagueResult.error || "Failed to create league", 
      errorCode: "LEAGUE_CREATION_FAILED" 
    };
  }

  const league = newLeagueResult.data!;

  const genericInvite = await InviteService.createGenericInvite(league.id!, user.id, numTeams)
  if (genericInvite.error || !genericInvite.data) {
    console.error("Failed to create generic invite: ", genericInvite.error);
    return { 
      success: false, 
      error: genericInvite.error || "Failed to create generic invite", 
      errorCode: "INVITE_CREATION_FAILED" 
    };
  }

  return { success: true, data: { league, genericInvite: genericInvite.data } };
}

export async function updateLeagueSettingsAction(leagueId: string, settings: SettingsFormState) : Promise<void> {
  const { user } = await requireAuth();
  if (!user) {
    console.error("User not logged in");
    throw new LeagueActionError("User not logged in", "AUTH_REQUIRED");
  }

  const updatedLeague = await SettingsService.saveSettings(leagueId, settings)
  if (updatedLeague.error) {
    console.error(updatedLeague.error || "Failed to update league settings");
    throw new LeagueActionError(updatedLeague.error || "Failed to update league settings", "LEAGUE_SETTINGS_UPDATE_FAILED");
  }

  return;
}

export async function scheduleDraftAction(leagueId: string, settings: SettingsFormState) : Promise<void> {
  const { user } = await requireAuth();
  if (!user) {
    console.error("User not logged in");
    throw new LeagueActionError("User not logged in", "AUTH_REQUIRED");
  }

  const updatedLeague = await SettingsService.saveDraftSettings(leagueId, settings)
  if (updatedLeague.error) {
    console.error(updatedLeague.error || "Failed to schedule draft");
    throw new LeagueActionError(updatedLeague.error || "Failed to schedule draft", "DRAFT_SCHEDULE_FAILED");
  }

  return;
}

export async function fetchRecentActivityAction(leagueId: string): Promise<RecentActivityItem[]> {
  const result = await getRecentActivityForLeague(leagueId);
  if (result.error || !result.data) {
    console.error(result.error ?? "Failed to fetch recent activity");
    return [];
  }
  return result.data;
}

export async function getPublicLeaguesAction(): Promise<League[]> {
  const result = await LeagueService.getPublicLeagues();
  
  if (result.error || !result.data) {
    console.error(result.error || "Failed to fetch public leagues");
    return [];
  }

  return result.data;
}

export async function joinPublicLeagueAction(leagueId: string): Promise<{ success: boolean; shortCode?: string; error?: string }> {
  const { user } = await requireAuth();
  if (!user) {
    return { success: false, error: "User not logged in" };
  }

  // Check if user is already a member
  const member = await MembersService.getLeagueMember(leagueId, user.id);
  if (member.data && member.data.status === "Joined") {
    const league = await LeagueService.getLeague(leagueId);
    if (league.data) {
      return { success: false, error: "You are already a member of this league", shortCode: league.data.short_code || "" };
    }
    return { success: false, error: "You are already a member of this league" };
  }

  const [leagueResult, memberCountResult] = await Promise.all([
    LeagueService.getLeague(leagueId),
    MembersService.getLeagueMemberCount(leagueId) // We should be able to use league.joined_members instead of this
  ]);

  if (leagueResult.error || !leagueResult.data) {
    return { success: false, error: leagueResult.error || "An error occurred finding the league" };
  }

  if (memberCountResult.error) {
    return { success: false, error: memberCountResult.error || "An error occurred counting league members" };
  }

  const numberOfTeams = leagueResult.data.number_of_teams;
  const joinedMembers = leagueResult.data.joined_members;
  const memberCount = memberCountResult.data;
  
  if (leagueResult.data.is_full) {
    return { success: false, error: "This league is full" };
  }

  // Create the new member
  const newMemberResult = await MembersService.createMember({
    league_id: leagueId,
    user_id: user.id,
    // manager_name is set by the database from profiles
    role: "member",
    status: "Joined",
  });

  if (newMemberResult.error || !newMemberResult.data) {
    return { success: false, error: newMemberResult.error || "An error occurred creating the member" };
  }

  prepareJoinableLeagueAfterJoin(leagueId);

  return { success: true, shortCode: leagueResult.data.short_code || "" };
}