"use server";

import { revalidatePath } from "next/cache";
import { Result } from "@/lib/types";
import { Draft, DraftQueue } from "@/lib/types";
import { requireAuth } from "@/lib/contexts/UserContext";
import { createClient } from "@/lib/database/server";
import { DraftService } from "@/lib/services/draft/draft_service";
import { MembersService } from "@/lib/services/league/members_service";
import { PlayerService } from "@/lib/services/player/player_service";
import {
  findById,
  findReadyToStart,
  updateScheduledStart,
  findByLeagueId,
} from "@/lib/database/queries/draft_queries";
import { EnrichedPlayer } from "@/lib/types/player_types";
import { AuthUser } from "@/lib/types/auth_types";

export async function fetchAllDraftData(draftId: string) {
  const draft = await DraftService.getDraftData(draftId);
  if (draft.error || !draft.data) throw draft.error;

  const draftPicks = await DraftService.getDraftPicksData(draftId);
  if (draftPicks.error) throw draftPicks.error;

  const draftQueues = await DraftService.getDraftQueuesData(draftId);
  if (draftQueues.error) throw draftQueues.error;

  return {
    draft: draft.data,
    draftPicks: draftPicks.data,
    draftQueues: draftQueues.data,
  };
}

export async function fetchDraftablePlayersAction(draftId: string) {
  const draftablePlayers =
    await DraftService.getDraftablePlayersEnriched(draftId);

  if (draftablePlayers.error || !draftablePlayers.data) {
    console.error(
      draftablePlayers.error || "Failed to fetch draftable players"
    );
    throw new Error(
      draftablePlayers.error || "Failed to fetch draftable players"
    );
  }

  return { players: draftablePlayers.data };
}

export async function fetchQueueWithPlayersAction(draftId: string, userId: string) {
  const queueResult = await DraftService.getDraftQueuesData(draftId);
  if (queueResult.error || !queueResult.data) {
    throw new Error(queueResult.error || "Failed to fetch queue");
  }

  const userQueue = queueResult.data.filter(q => q.user_id === userId);
  const playerIds = userQueue.map(q => q.player_id).filter(Boolean) as string[];
  
  const enrichedResult = await PlayerService.getEnrichedPlayers(playerIds);
  if (enrichedResult.error || !enrichedResult.data) {
    throw new Error(enrichedResult.error || "Failed to enrich players");
  }

  // Map queue items with enriched players
  const enrichedMap = new Map(
    enrichedResult.data.map(p => [p.id, p])
  );

  return userQueue.map(queueItem => ({
    ...queueItem,
    player: enrichedMap.get(queueItem.player_id)!,
  }));
}

export async function fetchPlayerData(playerId: string) {
  const playerData = await PlayerService.getPlayerData(playerId);
  if (playerData.error || !playerData.data) {
    console.error(playerData.error || "Failed to fetch player data");
    throw new Error(playerData.error || "Failed to fetch player data");
  }
  return playerData.data;
}

// TODO: Refactor all these functions to throw an error and the draft to use a try catch block
export async function getDraftByLeagueIDAction(leagueId: string) {
  const draft: Result<Draft> = await findByLeagueId(leagueId);
  if (draft.error || !draft.data) {
    console.error(draft.error || "Draft not found");
    return { data: null, error: draft.error || "Draft not found" };
  }

  return { data: draft.data, error: null };
}

export async function createDraftActions(
  leagueId: string,
  totalRounds: number,
  draftType: "snake" | "auction"
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to create a draft" };
  }

  const member = await MembersService.getLeagueMember(leagueId, user.id);

  if (!member.data || member.data.role !== "commissioner") {
    return { error: "You must be a commissioner to create a draft" };
  }

  const { data, error } = await DraftService.createDraft(
    leagueId,
    totalRounds,
    draftType
  );

  if (error) {
    return { data: null, error: error };
  }

  revalidatePath(`/leagues/${leagueId}`);
  return { data, error: null };
}

export async function startDraftNowAction(draftId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to start a draft" };
  }

  // Fetch draft first to get league_id
  const { data: draftData, error: draftError } = await findById(draftId);

  if (!draftData || draftError) {
    return { data: null, error: "Draft not found" };
  }

  if (draftData.status === "in_progress") {
    return { data: null, error: "Draft already started" };
  }

  // Now get the league member using the correct league_id
  const memberResult = await MembersService.getLeagueMember(
    draftData.league_id,
    user.id
  );

  if (memberResult.error || !memberResult.data) {
    return {
      data: null,
      error: memberResult.error || "Failed to verify league membership",
    };
  }

  if (memberResult.data.role !== "commissioner") {
    return { error: "You must be a commissioner to start a draft" };
  }

  const { data, error } = await DraftService.startDraft(draftId);

  if (error) {
    return { data: null, error: error };
  }

  revalidatePath(`/leagues/${draftData.league_id}`);
  return { data, error: null };
}

export async function checkAndStartDraftAction() {
  const { draftsToStart, error } = await findReadyToStart();

  if (error || !draftsToStart || draftsToStart.length === 0) {
    return { started: 0, error: error?.message || null };
  }

  const results = [];

  for (const draft of draftsToStart) {
    const { data, error: startError } = await DraftService.startDraft(
      draft.id
    );

    if (!startError) {
      results.push({ id: draft.id, error: null });
      //TODO: Make this go to the page that it should be for each draft
      revalidatePath(`/league/${draft.league_id}/draft`);
    } else {
      results.push({ id: draft.id, error: startError });
    }
  }

  return { started: results.length, draftIds: results, error: null };
}

export async function updateScheduledStartAction(
  draftId: string,
  newScheduledStart: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { data: null, error: "You must be logged in" };
  }

  const { data: draft } = await supabase
    .from("drafts")
    .select("status, league_id, leagues!inner(owner_id)")
    .eq("id", draftId)
    .single();

  if (!draft) {
    return { data: null, error: "Draft not found" };
  }

  if (draft.status === "in_progress") {
    return { data: null, error: "Draft already started" };
  }

  const leagueOwnerId = (draft.leagues as any).owner_id;

  if (leagueOwnerId !== user.id) {
    return {
      data: null,
      error: "You must be the league owner to update the scheduled start",
    };
  }

  if (newScheduledStart && newScheduledStart < new Date().toISOString()) {
    return { data: null, error: "Scheduled start must be in the future" };
  }

  const { data, error: updateError } = await updateScheduledStart(
    draftId,
    newScheduledStart
  );

  if (updateError) {
    return { data: null, error: updateError.message };
  }

  //TODO: Make this go to the page that it should be for each draft
  revalidatePath(`/league/${draft.league_id}`);
  return { data, error: null };
}

export async function makeDraftPickAction(draftId: string, playerId: string) {
  const { user }: { user: AuthUser } = await requireAuth();
  if (!user) {
    console.error("User not logged in");
    throw new Error("User not logged in");
  }

  console.warn("Making draft pick for user:", user.id, "draft:", draftId, "player:", playerId);
  const { data, error } = await DraftService.makePick(
    draftId,
    user.id,
    playerId
  );

  if (error) {
    // console.error("❌ Error making draft pick:", error);
    throw new Error(error);
  }

  // DB triggers will remove the player from all queues
  // DB triggers will advance the pick

  return data;
}

/**
 * NOT IMPLEMENTED: Auto-pick for current user (from queue or best available)
 */
export async function autoDraftPickAction(draftId: string, currentUserId: string) {

  const { data, error } = await DraftService.autoPick(draftId, currentUserId);
  if (error) {
    return { data: null, error };
  }

  return { data, error: null };
}

/**
 * NOT IMPLEMENTED: End a draft
 */
export async function endDraftAction(draftId: string) {
  const notImplemented = "NOT IMPLEMENTED: End a draft";
}

// ==========================================
// QUEUE MANAGEMENT ACTIONS
// ==========================================

/**
 * Add player to user's draft queue
 */
export async function addToQueueAction(
  draftId: string,
  leagueId: string,
  playerId: string
) {
  const { user } = await requireAuth();
  if (!user) {
    console.error("User not logged in");
    throw new Error("User not logged in");
  }

  const { data, error } = await DraftService.addToQueue(
    draftId,
    leagueId,
    user.id,
    playerId
  );

  if (error) {
    return { data: null, error };
  }

  return { data, error: null };
}

/**
 * Remove player from user's queue
 */
export async function removeFromQueueAction(draftId: string, playerId: string) {
  const { user } = await requireAuth();
  if (!user) {
    console.error("User not logged in");
    throw new Error("User not logged in");
  }

  const { error } = await DraftService.removeFromQueue(
    draftId,
    user.id,
    playerId
  );

  if (error) {
    console.error("❌ Error making draft pick:", error);
    throw new Error(error);
  }

  return;
}

/**
 * Reorder a single queue item (legacy - may cause constraint violations)
 */
export async function reorderQueueAction(
  draftId: string,
  queueId: string,
  newRank: number
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "You must be logged in" };
  }

  const { data, error } = await DraftService.reorderQueue(
    draftId,
    user.id,
    queueId,
    newRank
  );

  if (error) {
    return { data: null, error };
  }

  return { data, error: null };
}

/**
 * Reorder all queue items at once to avoid unique constraint violations
 */
export async function reorderQueueItemsAction(
  rankUpdates: Array<{ queueId: string; newRank: number }>
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, error: "You must be logged in" };
  }

  const { data, error } = await DraftService.reorderQueueItems(
    user.id,
    rankUpdates
  );

  if (error) {
    return { data: null, error };
  }

  return { data, error: null };
}

/**
 * Get user's queue with enriched player details
 */
export async function getUserQueueAction(draftId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be logged in");
  }

  const { data, error } = await DraftService.getUserQueue(draftId, user.id);

  if (error || !data) {
    console.error(error);
    throw new Error(error || "Failed to get user queue");
  }

  // Enrich queue items with player data
  const playerIds = data.map((q: any) => q.player_id).filter(Boolean) as string[];
  
  if (playerIds.length === 0) {
    // Return empty array if no queue items
    return [];
  }

  const enrichedResult = await PlayerService.getEnrichedPlayers(playerIds);
  if (enrichedResult.error || !enrichedResult.data) {
    throw new Error(enrichedResult.error || "Failed to enrich players");
  }

  // Create map for quick lookup
  const enrichedMap = new Map(
    enrichedResult.data.map(p => [p.id, p])
  );

  // Combine queue items with enriched players
  return data.map((queueItem: DraftQueue) => ({
    ...queueItem,
    player: enrichedMap.get(queueItem.player_id)!,
  }));
}

/**
 * Get draft picks with enriched player details
 */
export async function getDraftPicksAction(draftId: string) {
  const { data, error } = await DraftService.getDraftPicks(draftId);

  if (error || !data) {
    return { data: null, error: error || "Failed to fetch draft picks" };
  }

  // Enrich picks with player data
  const playerIds = [...new Set(data.map((pick: any) => pick.player_id).filter(Boolean))] as string[];
  
  if (playerIds.length === 0) {
    return { data: [], error: null };
  }

  const enrichedResult = await PlayerService.getEnrichedPlayers(playerIds);
  if (enrichedResult.error || !enrichedResult.data) {
    return { data: null, error: enrichedResult.error || "Failed to enrich players" };
  }

  // Create map for quick lookup
  const enrichedMap = new Map(
    enrichedResult.data.map(p => [p.id, p])
  );

  // Combine picks with enriched players
  const picksWithPlayers = data.map((pick: any) => {
    const enrichedPlayer = enrichedMap.get(pick.player_id);
    return {
      ...pick,
      // Use null instead of undefined, and handle missing players gracefully
      player: enrichedPlayer || null,
    };
  });

  return { data: picksWithPlayers, error: null };
}

/**
 * Get active draft for a league
 */
export async function getActiveDraftAction(leagueId: string) {
  const { data, error } = await DraftService.getActiveDraft(leagueId);

  if (error) {
    return { data: null, error };
  }

  return { data, error: null };
}

const inFlightTimeouts = new Map<string, Promise<{ data: any; error: any }>>();

export async function timeOutAction(draftId: string, userId: string) {
  const existingPromise = inFlightTimeouts.get(draftId);
  if (existingPromise) {
    return existingPromise;
  }
  
  const timeoutPromise = (async () => {
    try {
      const { data, error } = await DraftService.autoPick(draftId, userId);

      if (error) {
        console.error("[timeOutAction] Error in timeout auto-pick:", error);
        return { data: null, error };
      }

      return { data, error: null };
    } finally {
      inFlightTimeouts.delete(draftId);
    }
  })();

  inFlightTimeouts.set(draftId, timeoutPromise);

  return timeoutPromise;
}