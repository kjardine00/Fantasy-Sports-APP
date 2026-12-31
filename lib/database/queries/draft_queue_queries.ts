import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { DraftQueue, DraftQueueInsert, Player } from "@/lib/types";
import { deleteRows, findRow, findRows, insertRow, updateRows } from "@/lib/local-db/query";
import { nowIso } from "@/lib/local-db/ids";

type QueryError = { message: string } | null;

export async function find(draftId: string): Promise<Result<DraftQueue[]>> {
  const data = findRows<DraftQueue>(TABLES.DRAFT_QUEUES, (row) => row.draft_id === draftId).sort(
    (a, b) => a.rank - b.rank
  );
  return success(data);
}

export async function add(queue: DraftQueueInsert): Promise<Result<DraftQueue>> {
  return success(insertRow<DraftQueue>(TABLES.DRAFT_QUEUES, queue as DraftQueue));
}

export async function findByUser(draftId: string, userId: string): Promise<Result<DraftQueue[]>> {
  const data = findRows<DraftQueue>(
    TABLES.DRAFT_QUEUES,
    (row) => row.draft_id === draftId && row.user_id === userId
  ).sort((a, b) => a.rank - b.rank);
  return success(data);
}

export async function findByUserWithPlayers(draftId: string, userId: string) {
  const queues = (await findByUser(draftId, userId)).data ?? [];
  const data = queues.map((item) => {
    const player = findRow<Player>(TABLES.PLAYERS, (row) => row.id === item.player_id);
    return {
      ...item,
      players: player ? { id: player.id, name: player.name, team: player.team } : null,
    };
  });
  return { data, error: null as QueryError };
}

export async function removeById(queueId: string) {
  deleteRows<DraftQueue>(TABLES.DRAFT_QUEUES, (row) => row.id === queueId);
  return { error: null as QueryError };
}

export async function removeByPlayer(draftId: string, userId: string, playerId: string) {
  deleteRows<DraftQueue>(
    TABLES.DRAFT_QUEUES,
    (row) => row.draft_id === draftId && row.user_id === userId && row.player_id === playerId
  );
  return { error: null as QueryError };
}

export async function removePlayerFromAllQueues(
  draftId: string,
  playerId: string
): Promise<Result<any>> {
  const deleted = deleteRows<DraftQueue>(
    TABLES.DRAFT_QUEUES,
    (row) => row.draft_id === draftId && row.player_id === playerId
  );
  return success({ deleted });
}

export async function updateRank(queueId: string, newRank: number) {
  const [data] = updateRows<DraftQueue>(TABLES.DRAFT_QUEUES, (row) => row.id === queueId, {
    rank: newRank,
    updated_at: nowIso(),
  });
  return {
    data: data ?? null,
    error: (data ? null : { message: "Queue item not found" }) as QueryError,
  };
}

export async function updateAllRanks(
  userId: string,
  rankUpdates: Array<{ queueId: string; newRank: number }>
) {
  const tempRankBase = 10000;
  for (let i = 0; i < rankUpdates.length; i++) {
    const { error } = await updateRank(rankUpdates[i].queueId, tempRankBase + i);
    if (error) return { data: null, error };
  }
  for (const { queueId, newRank } of rankUpdates) {
    const { error } = await updateRank(queueId, newRank);
    if (error) return { data: null, error };
  }
  return { data: null, error: null as QueryError };
}

export async function clearByUser(draftId: string, userId: string) {
  deleteRows<DraftQueue>(
    TABLES.DRAFT_QUEUES,
    (row) => row.draft_id === draftId && row.user_id === userId
  );
  return { error: null as QueryError };
}

export async function removePlayerFromAll(
  draftId: string,
  playerId: string
): Promise<Result<void>> {
  deleteRows<DraftQueue>(
    TABLES.DRAFT_QUEUES,
    (row) => row.draft_id === draftId && row.player_id === playerId
  );
  return success(undefined);
}
