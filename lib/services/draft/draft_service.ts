import { createClient } from "@/lib/database/server";
import { Draft, DraftPick, DraftQueue } from "@/lib/types/database_types";
import { Player } from "@/lib/types/database_types";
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
  removePlayerFromAll as removePlayerFromAllQueues,
} from "@/lib/database/queries/draft_queue_queries";
import {
  countTeams,
  findPickOrderByUser,
} from "@/lib/database/queries/leagues_members_queries";
import { findAll as findAllPlayers } from "@/lib/database/queries/players_queries";
import { findAll as findAllRealTeams } from "@/lib/database/queries/real_teams_queries";
import { TABLES } from "@/lib/database/tables";
import { PlayerService } from "../player_service";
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

    const newDraft: Draft = {
      league_id: leagueId,
      is_active: false,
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

    if (draft.is_active) {
      return { data: null, error: "Draft already started" };
    }

    await this.assignPickOrder(draft.league_id);

    const firstUserId = await this.getPickingUserByPickNumber(
      draft.league_id,
      1,
      draft.draft_order_type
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

    const hasOrder = members.some((m) => m.draft_pick_order !== null);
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

    if (!members || members.length === 0) return null;

    const teamCount = members.length;
    const round = Math.ceil(pickNumber / teamCount);
    const pickInRound = ((pickNumber - 1) % teamCount) + 1;

    let orderIndex: number;

    if (draftOrderType === "snake" && round % 2 === 0) {
      // Even rounds: reverse order (N, N-1, ..., 1)
      orderIndex = teamCount - pickInRound;
    } else {
      // Odd rounds: normal order (1, 2, ..., N)
      orderIndex = pickInRound - 1;
    }

    return members[orderIndex]?.user_id || null;
  }

  static async endDraft(draftId: string) {
    const { data, error } = await endDraftQuery(draftId);

    if (error) {
      return { data: null, error: error.message };
    }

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

    const { exists } = await isPlayerDrafted(draftId, playerId);
    if (exists) {
      console.error("❌ Player already drafted");
      return failure("Player already drafted");
    }

    const { data: teamCount } = await countTeams(draft.league_id);
    if (!teamCount) {
      console.error("❌ Could not determine team count");
      return failure("Could not determine team count");
    }

    const pickOrder = ((draft.current_round - 1) % teamCount) + 1;

    const pick: DraftPick = {
      draft_id: draftId,
      league_id: draft.league_id,
      user_id: userId,
      player_id: playerId,
      round: draft.current_round,
      pick_number: draft.current_pick,
      pick_order: pickOrder,
    };

    const result = await createDraftPick(pick);
    if (result.error || !result.data) {
      console.error("❌ Error creating draft pick:", result.error);
      return failure(result.error || "Failed to create draft pick");
    }

    return success(result.data);
  }

  static async autoPick(draftId: string) {
    const { data, error } = await getDraftPicksWithPlayers(draftId);

    if (error) {
      return { data: null, error: error.message };
    }

    return { data, error: null };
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

    const queueItem: DraftQueue = {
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

  static async removePlayerFromAllQueues(
    draftId: string,
    playerId: string
  ) : Promise<Result<void>> {
    // Get all queues to find which users have this player
    const { data: allQueues, error: queueError } = await findDraftQueue(draftId);
    if (queueError || !allQueues) {
      console.error("❌ Could not get queues", queueError || "Queues not found");
      return failure(queueError || "Queues not found");
    }

    // Find all queue items with this player and group by user
    const affectedItems = allQueues.filter((item) => item.player_id === playerId);
    const affectedUserIds = [...new Set(affectedItems.map((item) => item.user_id))];

    // For each affected user, delete and renumber
    for (const userId of affectedUserIds) {
      const targetItem = affectedItems.find((item) => item.user_id === userId);
      if (!targetItem) continue;

      const targetRank = targetItem.rank;

      // Delete the player from this user's queue
      const { error } = await removePlayerFromQueue(draftId, userId, playerId);
      if (error) {
        console.error(`❌ Error removing player from queue for user ${userId}`, error);
        continue;
      }

      // Get updated queue after deletion and renumber items with rank > deleted rank
      const { data: userQueue } = await getUserQueue(draftId, userId);
      if (userQueue) {
        const itemsToRenumber = userQueue
          .filter((item) => item.id && item.rank > targetRank)
          .sort((a, b) => a.rank - b.rank);

        for (const item of itemsToRenumber) {
          await updateQueueRank(item.id!, item.rank - 1);
        }
      }
    }
    console.log("🔔 Player removed from all queues", playerId);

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

  private static async advancePick(draft: Draft, teamCount: number) {
    const nextPickNumber = draft.current_pick + 1;
    const totalPicks = draft.total_rounds * teamCount;

    if (nextPickNumber > totalPicks) {
      await endDraftQuery(draft.id!);
      return;
    }

    const nextRound = Math.ceil(nextPickNumber / teamCount);
    const nextUserId = await this.getPickingUserByPickNumber(
      draft.league_id,
      nextPickNumber,
      draft.draft_order_type
    );

    if (!nextUserId) {
      console.error("❌ Could not determine next user");
      return;
    }

    const nextDeadline = new Date(
      Date.now() + draft.pick_time_limit_seconds * 1000
    ).toISOString();

    await updateDraftQuery(draft.id!, {
      current_pick: nextPickNumber,
      current_round: nextRound,
      current_user_id: nextUserId,
      pick_deadline: nextDeadline,
    });
  }


}
