import { createClient } from "@/lib/database/server";
import { Draft, DraftInsert, DraftPick, DraftPickInsert, DraftQueue, DraftQueueInsert, Player } from "@/lib/types";
import { Result, success, failure } from "@/lib/types";
import {
  find as findDraft,
  create,
  findById,
  findByLeagueId,
  findActive as getActiveDraftQuery,
  update as updateDraftQuery,
  start as startDraftQuery,
  end as endDraftQuery,
} from "@/lib/database/queries/draft_queries";
import {
  find as findDraftPicks,
  create as createDraftPick,
  findManyWithPlayers as getDraftPicksWithPlayers,
  draftedExists as isPlayerDrafted,
  findDraftedPlayerIds as getDraftedPlayerIds,
} from "@/lib/database/queries/draft_picks_queries";
import {
  find as findDraftQueue,
  add as addToQueue,
  findByUser as getUserQueue,
  findByUserWithPlayers as getUserQueueWithPlayers,
  removeByPlayer as removePlayerFromQueue,
  updateRank as updateQueueRank,
  updateAllRanks as updateAllQueueRanks,
  removePlayerFromAll as removePlayerFromAllQueues,
} from "@/lib/database/queries/draft_queue_queries";
import {
  findPickOrderByUser,
} from "@/lib/database/queries/leagues_members_queries";
import {
  update as updateLeague,
} from "@/lib/database/queries/league_queries";
import { findAll as findAllPlayers } from "@/lib/database/queries/players_queries";
import { TABLES } from "@/lib/database/tables";
import { PlayerService } from "../player/player_service";
import { EnrichedPlayer } from "@/lib/types/player_types";

export class DraftService {
  // ==========================================
  // DRAFT REALTIME MANAGEMENT
  // ==========================================
  static async getDraftData(draftId: string) {
    const { data, error } = await findDraft(draftId);
    if (error) {
      console.error("❌ Failed to fetch draft data: " + error);
      return failure(error || "Failed to fetch draft data");
    }
    return success(data);
  }

  static async getDraftByLeagueId(leagueId: string) {
    const { data, error } = await findByLeagueId(leagueId);
    if (error) {
      console.error("❌ Failed to fetch draft data by league ID: " + error);
      return failure(error || "Failed to fetch draft data by league ID");
    }
    return success(data);
  }

  static async getDraftPicksData(draftId: string) {
    const { data, error } = await findDraftPicks(draftId);
    if (error) {
      console.error("❌ Failed to fetch draft picks data: " + error);
      return failure(error || "Failed to fetch draft picks data");
    }
    return success(data);
  }

  static async getDraftQueuesData(draftId: string) {
    const { data, error } = await findDraftQueue(draftId);
    if (error) {
      console.error("❌ Failed to fetch draft queues data: " + error);
      return failure(error || "Failed to fetch draft queues data");
    }
    return success(data);
  }

  // ==========================================
  // DRAFT MANAGEMENT
  // ==========================================
  static async createDraft(
    leagueId: string,
    totalRounds: number,
    draftType: "snake" | "auction"
  ) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: "User not authenticated" };
    }

    const existingDraft: Result<Draft> = await findByLeagueId(leagueId);
    if (existingDraft.error || !existingDraft.data) {
      console.error(existingDraft.error || "Draft not found");
      return failure(existingDraft.error || "Draft not found");
    }

    const newDraft: DraftInsert = {
      league_id: leagueId,
      status: "not_started",
      current_pick: 1,
      current_round: 1,
      total_rounds: totalRounds,
      pick_time_limit_seconds: 90,
      draft_order_type: draftType,
    };

    const { data, error } = await create(newDraft);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  }

  static async startDraft(draftId: string) {
    const { data: draft } = await findById(draftId);

    if (!draft) {
      return { data: null, error: "Draft not found" };
    }

    if (draft.status === "in_progress") {
      return { data: null, error: "Draft already started" };
    }

    if (!draft.draft_order_type) {
      return { data: null, error: "Draft order type not set" };
    }

    if (!draft.pick_time_limit_seconds) {
      return { data: null, error: "Pick time limit not set" };
    }

    await this.assignPickOrder(draft.league_id);

    const firstUserId = await this.getPickingUserByPickNumber(
      draft.league_id,
      1,
      draft.draft_order_type as "snake" | "auction"
    );

    if (!firstUserId) {
      return { data: null, error: "No users found in the league" };
    }

    const deadline = new Date(
      Date.now() + draft.pick_time_limit_seconds * 1000
    ).toISOString();

    const { data, error } = await startDraftQuery(
      draftId,
      firstUserId,
      deadline
    );

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  }

  private static async assignPickOrder(leagueId: string) {
    const { data: members } = await findPickOrderByUser(leagueId);

    if (!members || members.length === 0) return;

    const hasOrder = members.some((m: any) => m.draft_pick_order !== null);
    if (hasOrder) return;

    const shuffled = [...members].sort(() => Math.random() - 0.5);

    const supabase = await createClient();
    for (let i = 0; i < shuffled.length; i++) {
      await supabase
        .from(TABLES.LEAGUES_MEMBERS)
        .update({ draft_pick_order: i + 1 })
        .eq("user_id", shuffled[i].user_id)
        .eq("league_id", leagueId);
    }
  }

  private static async getPickingUserByPickNumber(
    leagueId: string,
    pickNumber: number,
    draftOrderType: "snake" | "auction"
  ) {
    const { data: members } = await findPickOrderByUser(leagueId);

    if (!members || members.length === 0) {
      console.log("🔍 [getPickingUserByPickNumber] No members found");
      return null;
    }

    const teamCount = members.length;
    const round = Math.ceil(pickNumber / teamCount);
    // Calculate 0-based position in round (0 to teamCount-1)
    const positionInRound = (pickNumber - 1) % teamCount;

    let orderIndex: number;
    const isEvenRound = round % 2 === 0;
    const isSnakeDraft = draftOrderType === "snake";

    if (isSnakeDraft && isEvenRound) {
      // Even rounds: reverse order (last team first, first team last)
      // positionInRound 0 -> last team (index teamCount-1)
      // positionInRound 1 -> second-to-last team (index teamCount-2)
      // etc.
      orderIndex = teamCount - 1 - positionInRound;
    } else {
      // Odd rounds: normal order (first team first, last team last)
      // positionInRound 0 -> first team (index 0)
      // positionInRound 1 -> second team (index 1)
      // etc.
      orderIndex = positionInRound;
    }

    const selectedUserId = members[orderIndex]?.user_id || null;

    // Only log if there's an issue or for debugging
    if (!selectedUserId) {
      console.warn("⚠️ [getPickingUserByPickNumber] No user found", {
        pickNumber,
        round,
        orderIndex,
        teamCount
      });
    }

    return selectedUserId;
  }

  static async endDraft(draftId: string) {
    // First, get the draft to find the league_id
    const { data: draft, error: draftError } = await findById(draftId);
    
    if (draftError || !draft) {
      console.error("❌ Failed to fetch draft:", draftError);
      return { data: null, error: draftError?.message || "Draft not found" };
    }

    // End the draft (update drafts table)
    // The trigger will automatically update leagues.draft_status to 'completed'
    const { data, error } = await endDraftQuery(draftId);

    if (error) {
      console.error("❌ Error ending draft:", error);
      return { data: null, error: error.message };
    }

    // Note: leagues.draft_status is automatically updated by trigger when draft.status changes
    return { data, error: null };
  }

  static async getActiveDraft(leagueId: string) {
    const { data, error } = await getActiveDraftQuery(leagueId);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  }


  // ==========================================
  // DRAFT PICK LOGIC
  // ==========================================
  static async getDraftablePlayersEnriched(
    draftId: string
  ): Promise<Result<EnrichedPlayer[]>> {
    const { data: allPlayers, error: playersError } = await findAllPlayers();
    const { data: draftPicks, error: draftPicksError } =
      await findDraftPicks(draftId);

    if (playersError || !allPlayers) {
      return failure(playersError || "Failed to fetch players");
    }

    if (draftPicksError || !draftPicks) {
      return failure(draftPicksError || "Failed to fetch draft picks");
    }

    const draftablePlayers = allPlayers.filter((player) => {
      return !draftPicks.some((pick) => pick.player_id === player.id);
    });

    const playerIds = draftablePlayers.map((p) => p.id!).filter(Boolean);
    const enrichedPlayers = await PlayerService.getEnrichedPlayers(playerIds);

    return PlayerService.getEnrichedPlayers(playerIds);
  }

  static async makePick(
    draftId: string,
    userId: string,
    playerId: string
  ): Promise<Result<DraftPick>> {
    const { data: draft, error: draftError } = await findById(draftId);
    if (draftError || !draft) {
      console.error("❌ Draft not found");
      return failure("Draft not found");
    }

    if (draft.current_user_id !== userId) {
      console.error("❌ It's not your turn to pick");
      return failure("It's not your turn to pick");
    }

    if (draft.current_round === null || draft.current_pick === null) {
      console.error("❌ Draft state is invalid - current round or pick is null");
      return failure("Draft state is invalid");
    }

    const { exists } = await isPlayerDrafted(draftId, playerId);
    if (exists) {
      console.error("❌ Player already drafted");
      return failure("Player already drafted");
    }

    const pick: DraftPickInsert = {
      draft_id: draftId,
      league_id: draft.league_id,
      user_id: userId,
      player_id: playerId,
      round: draft.current_round ?? 1,
      pick_number: draft.current_pick ?? 1,
    };

    const result = await createDraftPick(pick);
    if (result.error || !result.data) {
      console.error("❌ [makePick] Error creating draft pick:", result.error);
      return failure(result.error || "Failed to create draft pick");
    }

    console.log("✅ [makePick] Pick", pick.pick_number, "created, advancing draft");

    // Advance to the next pick after successful pick
    await this.advancePick(draft.id);

    return success(result.data);
  }

  private static async advancePick(draftId: string) {
    // Fetch the latest draft state to ensure we have current data
    const { data: draft, error: draftError } = await findById(draftId);
    if (draftError || !draft) {
      console.error("❌ [advancePick] Failed to fetch draft:", draftError);
      return;
    }

    // Get members for this league
    const { data: members } = await findPickOrderByUser(draft.league_id);
    if (!members || members.length === 0) {
      console.error("❌ [advancePick] No members found in league");
      return;
    }

    const teamCount = members.length;
    const currentPick = draft.current_pick ?? 0;
    const nextPickNumber = currentPick + 1;
    const totalPicks = (draft.total_rounds ?? 0) * teamCount;

    // Check if draft is complete
    if (nextPickNumber > totalPicks) {
      console.log("✅ [advancePick] Draft complete, ending draft");
      await this.endDraft(draft.id);
      return;
    }

    // Calculate next round and user
    const nextRound = Math.ceil(nextPickNumber / teamCount);
    const nextUserId = await this.getPickingUserByPickNumber(
      draft.league_id,
      nextPickNumber,
      draft.draft_order_type as "snake" | "auction"
    );

    if (!nextUserId) {
      console.error("❌ [advancePick] Could not determine next user");
      return;
    }

    // Calculate new deadline
    const nextDeadline = new Date(
      Date.now() + (draft.pick_time_limit_seconds ?? 90) * 1000
    ).toISOString();

    // Update draft with next pick info
    const { error } = await updateDraftQuery(draft.id, {
      current_pick: nextPickNumber,
      current_round: nextRound,
      current_user_id: nextUserId,
      pick_deadline: nextDeadline,
    });

    if (error) {
      console.error("❌ [advancePick] Error advancing pick:", error);
    } else {
      console.log("✅ [advancePick] Advanced to pick", nextPickNumber, "round", nextRound);
    }
  }

  static async autoPick(draftId: string, callerId?: string) {
    // Basic validation
    if (!draftId) {
      return { data: null, error: "Invalid draft_id" };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    
    if (!serviceRoleKey) {
      console.error("❌ SUPABASE_SERVICE_ROLE_KEY not configured");
      return { data: null, error: "Service role key not configured" };
    }

    if (!anonKey) {
      console.error("❌ NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY not configured");
      return { data: null, error: "Anon key not configured" };
    }

    const functionUrl = `${supabaseUrl}/functions/v1/draft-auto-pick`;
    const requestBody = { 
      draft_id: draftId,
      ...(callerId && { caller_id: callerId })
    };

    try {
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': anonKey,
          'Authorization': `Bearer ${serviceRoleKey}`
        },
        body: JSON.stringify(requestBody)
      });

      // Get response body
      const responseText = await response.text();
      let responseData;
      
      try {
        responseData = JSON.parse(responseText);
      } catch {
        responseData = { error: responseText || `HTTP ${response.status}` };
      }

      // Log response with request ID if available
      const requestId = response.headers.get('sb-request-id') || 
                       response.headers.get('x-deno-execution-id') ||
                       'unknown';
      
      console.log(`📝 Edge function response`, {
        status: response.status,
        request_id: requestId,
        draft_id: draftId,
        success: response.ok,
        response_data: responseData
      });

      // Success case
      if (response.ok) {
        // Check if response explicitly indicates failure
        if (responseData && responseData.success === false) {
          return { data: null, error: responseData.error || "Auto-pick failed" };
        }
        
        // Note: The edge function should handle advancing the pick and updating the deadline.
        // If it doesn't, we'll try to update it here, but this is a fallback.
        // The edge function's advancePick logic should be the source of truth.
        try {
          // Wait a brief moment to allow the edge function to complete its updates
          await new Promise(resolve => setTimeout(resolve, 100));
          
          const { data: draft, error: draftError } = await findById(draftId);
          if (!draftError && draft && draft.status === "in_progress" && draft.pick_time_limit_seconds) {
            // Only update if the deadline hasn't been set or is in the past
            // This prevents overwriting a deadline that was already set by the edge function
            const currentDeadline = draft.pick_deadline ? new Date(draft.pick_deadline).getTime() : 0;
            const now = Date.now();
            
            // Only update if deadline is missing or expired (edge function should have set it)
            if (!draft.pick_deadline || currentDeadline <= now) {
              const nextDeadline = new Date(
                now + draft.pick_time_limit_seconds * 1000
              ).toISOString();

              // Update the draft with the new pick_deadline
              const { error: updateError } = await updateDraftQuery(draftId, {
                pick_deadline: nextDeadline,
              });

              if (updateError) {
                // Log but don't fail - edge function may have already updated it
                console.warn("⚠️ Failed to update pick_deadline after auto-pick (may have been updated by edge function):", updateError.message);
              } else {
                console.log("✅ Updated pick_deadline after auto-pick:", nextDeadline);
              }
            } else {
              console.log("✅ pick_deadline already set by edge function:", draft.pick_deadline);
            }
          }
        } catch (deadlineError) {
          // Log error but don't fail the request - the auto-pick already succeeded
          // The edge function should have handled the deadline update
          console.warn("⚠️ Error updating pick_deadline after auto-pick (edge function should have handled it):", deadlineError);
        }
        
        // If success is true or undefined, treat as success
        return { data: responseData, error: null };
      }

      // Handle error codes
      if (response.status === 400) {
        console.error("❌ Bad request (400):", responseData);
        return { data: null, error: responseData.error || "Invalid request" };
      }

      if (response.status === 401 || response.status === 403) {
        console.error("❌ Authentication error:", response.status);
        return { data: null, error: "Authentication failed" };
      }

      if (response.status === 409) {
        console.warn("⚠️ Conflict (409) - concurrent pick detected");
        return { data: null, error: "Concurrent pick detected" };
      }

      // Other errors
      console.error(`❌ Edge function error (${response.status}):`, responseData);
      return { 
        data: null, 
        error: responseData.error || `Edge function failed: ${response.status}` 
      };

    } catch (err) {
      console.error("❌ Unexpected error calling edge function:", err);
      return { 
        data: null, 
        error: err instanceof Error ? err.message : "Unknown error" 
      };
    }
  }

  static async getDraftPicks(draftId: string) {
    const { data, error } = await getDraftPicksWithPlayers(draftId);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  }

  // ==========================================
  // QUEUE MANAGEMENT
  // ==========================================
  static async addToQueue(
    draftId: string,
    leagueId: string,
    userId: string,
    playerId: string
  ): Promise<Result<DraftQueue>> {
    const { exists } = await isPlayerDrafted(draftId, playerId);
    if (exists) {
      console.error("❌ Player already drafted");
      return failure("This player has already been drafted");
    }

    // Check the current user's queue and get the next rank
    const queue = await getUserQueue(draftId, userId);
    if (queue.error) {
      console.error("❌ Could not get user queue", queue.error);
      return failure(queue.error);
    }
    const nextRank = (queue.data?.length ?? 0) + 1;

    const queueItem: DraftQueueInsert = {
      draft_id: draftId,
      league_id: leagueId,
      user_id: userId,
      player_id: playerId,
      rank: nextRank,
    };

    const result = await addToQueue(queueItem);

    if (result.error) {
      console.error("❌ Error adding player to queue", result.error);
      return failure(result.error);
    }

    if (!result.data) {
      console.error("❌ Queue addition returned no data");
      return failure("Failed to add player to queue");
    }

    return success(result.data);
  }

  static async getUserQueue(draftId: string, userId: string) {
    const { data, error } = await getUserQueueWithPlayers(draftId, userId);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
  }

  static async removeFromQueue(
    draftId: string,
    userId: string,
    playerId: string
  ): Promise<Result<void>> {
    const { data: userQueue, error: queueError } = await getUserQueue(draftId, userId);
    if (queueError || !userQueue) {
      console.error("❌ Could not get queue", queueError || "Queue not found");
      return failure(queueError || "Queue not found");
    }

    const targetItem = userQueue.find((item) => item.player_id === playerId);
    if (!targetItem) {
      return failure("Player not found in queue");
    }

    const { error } = await removePlayerFromQueue(draftId, userId, playerId);
    if (error) {
      return failure(error.message);
    }

    const itemsToRenumber = userQueue
      .filter((item) => item.id && item.player_id !== playerId && item.rank > targetItem.rank)
      .sort((a, b) => a.rank - b.rank);
    
    for (const item of itemsToRenumber) {
      await updateQueueRank(item.id!, item.rank - 1);
    }

    return success(undefined);
  }

  static async reorderQueue(
    draftId: string,
    userId: string,
    queueId: string,
    newRank: number
  ) {
    const { error } = await updateQueueRank(queueId, newRank);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data: null, error: null };
  }

  /**
   * Reorders all queue items for a user by updating all ranks at once.
   * This prevents unique constraint violations when reordering.
   */
  static async reorderQueueItems(
    userId: string,
    rankUpdates: Array<{ queueId: string; newRank: number }>
  ) {
    const { error } = await updateAllQueueRanks(userId, rankUpdates);

    if (error) {
      return { data: null, error: error.message || "Failed to reorder queue" };
    }

    return { data: null, error: null };
  }

  // ==========================================
  // HELPER METHODS
  // ==========================================

  static async getNextAvailableFromQueue(draftId: string, userId: string) {
    const { data: queue } = await getUserQueue(draftId, userId);
    if (!queue || queue.length === 0) {
      return { data: null, error: "No players in queue" };
    }

    const { data: draftedIds } = await getDraftedPlayerIds(draftId);
    if (!draftedIds) return null;

    for (const queueItem of queue) {
      if (!draftedIds.includes(queueItem.player_id)) {
        return queueItem.player_id;
      }
    }

    return null;
  }

  


}
