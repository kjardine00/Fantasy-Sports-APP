"use server";

import { Result } from "@/lib/types"

import { requireAuth } from "../contexts/UserContext";
import { SettingsFormState } from "@/lib/types/settings_types";
import { LeagueActionError, LeagueActionResult } from "@/lib/types/error_types";
import { League, Invite, LeagueSettings } from "@/lib/types";
import { LeagueService } from "../services/league/leagues_service";
import { InviteService } from "../services/invite/invite_service";
import { SettingsService } from "../services/league/settings_service";
import { MembersService } from "../services/league/members_service";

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

  // 2. Validate Form Data
  // TODO: Make sure this is actually validating the form data
  const numOfDuplicatePlayersValue = formData.get("numOfDuplicatePlayers") as string;
  // numOfDuplicatePlayers can be "None", "1", "2", "3" from the form
  // Pass as string to let the service handle parsing
  const data = {
    name: formData.get("name") as string,
    numberOfTeams: parseInt(formData.get("numberOfTeams") as string),
    // useChemistry: formData.get("useChemistry") as string === "Yes", // Commented out - using default
    useChemistry: (formData.get("useChemistry") as string) === "Yes" || false, // Default to false if not provided
    numOfDuplicatePlayers: numOfDuplicatePlayersValue || "None", // Pass as string to handle "None" case
    isPublic: formData.get("isPublic") as string === "Yes",
  };

  // 3. Create League
  const newLeague = await LeagueService.createLeague(user.id, data);
  if (newLeague.error || !newLeague.data) {
    console.error("Failed to create league: ", newLeague.error);
    return { 
      success: false, 
      error: newLeague.error || "Failed to create league", 
      errorCode: "LEAGUE_CREATION_FAILED" 
    };
  }

  const league = newLeague.data!;

  const genericInvite = await InviteService.createGenericInvite(league.id!, user.id, data.numberOfTeams)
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

  // Get league and member count in parallel for better performance
  const [leagueResult, memberCountResult] = await Promise.all([
    LeagueService.getLeague(leagueId),
    MembersService.getLeagueMemberCount(leagueId)
  ]);

  if (leagueResult.error || !leagueResult.data) {
    return { success: false, error: leagueResult.error || "An error occurred finding the league" };
  }

  if (memberCountResult.error) {
    return { success: false, error: memberCountResult.error || "An error occurred counting league members" };
  }

  const settings = leagueResult.data.settings as LeagueSettings | null;
  const memberCount = memberCountResult.data;
  
  if (memberCount === null || memberCount >= (settings?.numberOfTeams ?? 0)) {
    return { success: false, error: "This league is full" };
  }

  // Create the new member
  const newMemberResult = await MembersService.createMember({
    league_id: leagueId,
    user_id: user.id,
    role: "member",
    abbreviation: null,
    team_name: null,
    status: "Joined",
  });

  if (newMemberResult.error || !newMemberResult.data) {
    return { success: false, error: newMemberResult.error || "An error occurred creating the member" };
  }

  return { success: true, shortCode: leagueResult.data.short_code || "" };
}