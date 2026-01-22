import { Result, success, failure } from "@/lib/types";

import { SettingsFormState } from "@/lib/types/settings_types";
import { League, LeagueSettings, Draft, DraftInsert } from "@/lib/types";
import { findById, update } from "@/lib/database/queries/league_queries";
import { findByLeagueId, update as updateDraft, create as createDraft } from "@/lib/database/queries/draft_queries";

export class SettingsService {
  static async getLeagueSettings(leagueId: string): Promise<Result<SettingsFormState>> {
    const league: Result<League> = await findById(leagueId)
    if (league.error || !league.data) {
      console.error(league.error || "League not found");
      return failure(league.error || "Failed to get league settings");
    }

    // If draft is missing, let settings handle defaults 
    const draft: Result<Draft> = await findByLeagueId(leagueId)
    if (draft.error || !draft.data) {
      console.error(draft.error || "Draft not found");
    }

    // Read from individual columns instead of settings JSONB
    const settings: SettingsFormState = {
      // league name
      leagueName: league.data.name,
      // league settings - read from individual columns
      numberOfTeams: league.data.number_of_teams ?? 10,
      isPublic: league.data.is_public ?? false,
      // draft settings
      draftType: (draft.data?.draft_order_type as "snake" | "auction") ?? "snake",
      scheduledStart: draft.data?.scheduled_start ?? "",
      timePerPick: draft.data?.pick_time_limit_seconds ?? 90,
      // more league settings - read from individual columns
      rosterSize: league.data.roster_size ?? 10,
      totalStartingPlayers: league.data.starting_players ?? 6,
      // Advanced settings - these don't have columns yet, using defaults
      // TODO: These may need to be removed or stored elsewhere
      allowDuplicatePicks: false,
      numberOfDuplicates: 0,
      useChemistry: false,
      chemistryMultiplier: 1.5,
      useBigPlays: false,
      bigPlaysMultiplier: 2,
    }

    return success(settings);
  }

  // Save draft settings - creates draft if it doesn't exist (used when scheduling)
  static async saveDraftSettings(leagueId: string, form: SettingsFormState): Promise<Result<League>> {
    const league: Result<League> = await findById(leagueId)
    if (league.error || !league.data) {
      console.error(league.error || "League not found");
      return failure(league.error || "League not found");
    }

    // Find or create draft (for scheduling, draft should exist)
    let draft: Result<Draft> = await findByLeagueId(leagueId);
    if (draft.error || !draft.data) {
      // Draft doesn't exist, create it when scheduling
      const newDraft: DraftInsert = {
        league_id: leagueId,
        status: "not_started",
        current_pick: 1,
        current_round: 1,
        total_rounds: form.rosterSize,
        pick_time_limit_seconds: form.timePerPick,
        draft_order_type: form.draftType,
        scheduled_start: form.scheduledStart || null,
      };

      const createdDraftResult = await createDraft(newDraft);
      if (createdDraftResult.error || !createdDraftResult.data) {
        const errorMessage = createdDraftResult.error?.message || 
                           (typeof createdDraftResult.error === 'string' ? createdDraftResult.error : null) ||
                           "Failed to create draft";
        console.error(errorMessage);
        return failure(errorMessage);
      }
      
      draft = success(createdDraftResult.data);
    } else {
      // Draft exists, update it
      const draftSettings: Partial<Draft> = {
        scheduled_start: form.scheduledStart || null,
        pick_time_limit_seconds: form.timePerPick,
        draft_order_type: form.draftType,
        total_rounds: form.rosterSize,
      };

      const updatedDraft = await updateDraft(draft.data.id!, draftSettings)
      if (updatedDraft.error || !updatedDraft.data) {
        console.error(updatedDraft.error?.message || "Failed to update draft");
        return failure(updatedDraft.error?.message || "Failed to update draft");
      }
    }

    // Also update league roster_size if it changed
    const updatedLeague = await update({
      id: league.data.id!,
      roster_size: form.rosterSize,
    })
    if (updatedLeague.error || !updatedLeague.data) {
      console.error(updatedLeague.error || "Failed to update league roster size");
      // Don't fail if this update fails, draft was already saved
    }
    
    return success(league.data);
  }

  //TODO: Add Validation for draft time, number of teams, Lock Settings after draft is started.
  static async saveSettings(leagueId: string, form: SettingsFormState): Promise<Result<League>> {
    const league: Result<League> = await findById(leagueId)
    if (league.error || !league.data) {
      console.error(league.error || "League not found");
      return failure(league.error || "League not found");
    }

    // Check if draft exists (optional - draft may not exist yet)
    const draft: Result<Draft> = await findByLeagueId(leagueId);

    // Update league with individual columns instead of settings JSONB
    const updatedLeague = await update({
      id: league.data!.id!,
      name: form.leagueName,
      is_public: form.isPublic,
      number_of_teams: form.numberOfTeams,
      roster_size: form.rosterSize,
      starting_players: form.totalStartingPlayers,
    })
    if (updatedLeague.error || !updatedLeague.data) {
      console.error(updatedLeague.error || "Failed to update league");
      return failure(updatedLeague.error || "Failed to update league");
    }

    // Note: Advanced settings (allowDuplicatePicks, useChemistry, useBigPlays, etc.)
    // don't have individual columns yet. These are currently ignored when saving.
    // TODO: Either add columns for these or remove them from the UI

    // Only update draft if it exists (draft is optional)
    if (!draft.error && draft.data) {
      const draftSettings: Partial<Draft> = {
        scheduled_start: form.scheduledStart || null,
        pick_time_limit_seconds: form.timePerPick,
        draft_order_type: form.draftType,
        total_rounds: form.rosterSize, // Update total_rounds if roster size changed
      };

      const updatedDraft = await updateDraft(draft.data.id!, draftSettings)
      if (updatedDraft.error || !updatedDraft.data) {
        console.error(updatedDraft.error?.message || "Failed to update draft");
        // Don't fail the entire operation if draft update fails
        // Just log the error and continue
      }
    }
    
    return success(updatedLeague.data);
  }

  static getDefaults(): SettingsFormState {
    return {
      leagueName: "",
      numberOfTeams: 10,
      isPublic: false,
      draftType: "snake",
      scheduledStart: "",
      timePerPick: 90,
      rosterSize: 10,
      totalStartingPlayers: 6,
      allowDuplicatePicks: false,
      numberOfDuplicates: 0,
      useChemistry: true,
      chemistryMultiplier: 1.5,
      useBigPlays: false,
      bigPlaysMultiplier: 2,
    };
  }
}
