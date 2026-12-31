import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { DraftPick, DraftPickInsert, Player } from "@/lib/types";
import { findRow, findRows, insertRow } from "@/lib/local-db/query";
import { removePlayerFromAllQueues } from "@/lib/local-db/triggers";
import { persistDatabase } from "@/lib/local-db/store";

type QueryError = { message: string } | null;

export async function find(draftId: string): Promise<Result<DraftPick[]>> {
  const data = findRows<DraftPick>(TABLES.DRAFT_PICKS, (row) => row.draft_id === draftId).sort(
    (a, b) => a.pick_number - b.pick_number
  );
  return success(data);
}

export async function create(pick: DraftPickInsert): Promise<Result<DraftPick>> {
  const data = insertRow<DraftPick>(TABLES.DRAFT_PICKS, {
    ...(pick as DraftPick),
    picked_at: pick.picked_at ?? new Date().toISOString(),
  });
  removePlayerFromAllQueues(pick.draft_id, pick.player_id);
  persistDatabase();
  return success(data);
}

export async function findManyWithPlayers(draftId: string) {
  const picks = (await find(draftId)).data ?? [];
  const data = picks.map((pick) => {
    const player = findRow<Player>(TABLES.PLAYERS, (row) => row.id === pick.player_id);
    return {
      ...pick,
      players: player
        ? { id: player.id, name: player.name, team_id: player.team_id }
        : null,
    };
  });
  return { data, error: null as QueryError };
}

export async function draftedExists(draftId: string, playerId: string) {
  const data = findRow<DraftPick>(
    TABLES.DRAFT_PICKS,
    (row) => row.draft_id === draftId && row.player_id === playerId
  );
  return { exists: !!data, error: null as QueryError };
}

export async function findDraftedPlayerIds(draftId: string) {
  const data = findRows<DraftPick>(TABLES.DRAFT_PICKS, (row) => row.draft_id === draftId).map(
    (pick) => pick.player_id
  );
  return { data, error: null as QueryError };
}
