import { createClient } from "@/lib/database/server";
import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { DraftQueue, DraftQueueInsert } from "@/lib/types";

// Emojis for logging : ❌ ✅ ⚠️ 💾
// ============== FIND ==============
export async function find(draftId: string): Promise<Result<DraftQueue[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .select("*")
    .eq("draft_id", draftId)
    .order("rank", { ascending: true });

  if (error || !data) {
    return failure(error?.message || "❌ Failed to fetch draft queues");
  }
  return success(data);
}

export async function add(queue: DraftQueueInsert): Promise<Result<DraftQueue>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .insert(queue)
    .select()
    .single();

  if (error || !data) {
    return failure(error?.message || "❌ Failed to add player to queue");
  }
  return success(data);
}

export async function findByUser(
  draftId: string,
  userId: string
): Promise<Result<DraftQueue[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .select("*")
    .eq("draft_id", draftId)
    .eq("user_id", userId)
    .order("rank", { ascending: true });

  if (error) {
    return failure(error.message);
  }

  return success(data);
}

// TODO: Consider consolidating with findByUser using optional include parameter
export async function findByUserWithPlayers(draftId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .select(
      `
        *,
        players:player_id (
          id,
          name,
          team
        )
      `
    )
    .eq("draft_id", draftId)
    .eq("user_id", userId)
    .order("rank", { ascending: true });

  return { data, error };
}

export async function removeById(queueId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .delete()
    .eq("id", queueId);

  return { error };
}

export async function removeByPlayer(
  draftId: string,
  userId: string,
  playerId: string
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .delete()
    .eq("draft_id", draftId)
    .eq("user_id", userId)
    .eq("player_id", playerId);

  return { error };
}

export async function removePlayerFromAllQueues(
  draftId: string,
  playerId: string
): Promise<Result<any>> {
  const supabase = await createClient(); // ensure this returns an authenticated client
  const { data, error } = await supabase.functions.invoke(
    "remove-draft-queue",
    {
      body: JSON.stringify({ draftId, playerId }),
    }
  );

  if (error) {
    return failure(error.message);
  }

  return success(data);
}

export async function updateRank(queueId: string, newRank: number) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .update({
      rank: newRank,
      updated_at: new Date().toISOString(),
    })
    .eq("id", queueId)
    .select()
    .single();

  return { data, error };
}

/**
 * Updates all queue items' ranks for a user.
 * This is used when reordering to avoid unique constraint violations.
 * Strategy: First set all ranks to temporary high values, then set final ranks.
 */
export async function updateAllRanks(
  userId: string,
  rankUpdates: Array<{ queueId: string; newRank: number }>
) {
  const supabase = await createClient();
  const updatedAt = new Date().toISOString();

  // First, set all ranks to temporary high values to avoid conflicts
  const tempRankBase = 10000;
  for (let i = 0; i < rankUpdates.length; i++) {
    const { queueId } = rankUpdates[i];
    const { error } = await supabase
      .from(TABLES.DRAFT_QUEUES)
      .update({
        rank: tempRankBase + i,
        updated_at: updatedAt,
      })
      .eq("id", queueId);

    if (error) {
      return { data: null, error };
    }
  }

  // Then, set all ranks to their final values
  for (const { queueId, newRank } of rankUpdates) {
    const { error } = await supabase
      .from(TABLES.DRAFT_QUEUES)
      .update({
        rank: newRank,
        updated_at: updatedAt,
      })
      .eq("id", queueId);

    if (error) {
      return { data: null, error };
    }
  }

  return { data: null, error: null };
}

export async function clearByUser(draftId: string, userId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .delete()
    .eq("draft_id", draftId)
    .eq("user_id", userId);

  return { error };
}

export async function removePlayerFromAll(
  draftId: string,
  playerId: string
): Promise<Result<void>> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from(TABLES.DRAFT_QUEUES)
    .delete()
    .eq("draft_id", draftId)
    .eq("player_id", playerId);

  if (error) {
    return failure(error.message);
  }

  return success(data);
}
