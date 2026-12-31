import { TABLES } from "@/lib/database/tables";
import { Result, success, failure } from "@/lib/types";
import { Draft, DraftInsert } from "@/lib/types";
import { findRow, findRows, insertRow, updateRows } from "@/lib/local-db/query";
import { nowIso } from "@/lib/local-db/ids";
import { onDraftCompleted } from "@/lib/local-db/triggers";
import type { League } from "@/lib/types";

type QueryError = { message: string } | null;

export async function find(draftId: string): Promise<Result<Draft>> {
  const data = findRow<Draft>(TABLES.DRAFTS, (row) => row.id === draftId);
  if (!data) return failure("Failed to fetch draft");
  return success(data);
}

export async function create(draft: DraftInsert) {
  const data = insertRow<Draft>(TABLES.DRAFTS, {
    ...(draft as Draft),
    status: draft.status ?? "not_started",
    updated_at: nowIso(),
  });
  return { data, error: null as QueryError };
}

export async function findById(draftId: string) {
  const data = findRow<Draft>(TABLES.DRAFTS, (row) => row.id === draftId);
  return { data, error: (data ? null : { message: "Draft not found" }) as QueryError };
}

export async function findReadyToStart() {
  const now = new Date().toISOString();
  const draftsToStart = findRows<Draft>(
    TABLES.DRAFTS,
    (row) =>
      row.status === "not_started" &&
      !!row.scheduled_start &&
      row.scheduled_start <= now
  ).map((row) => ({ id: row.id, league_id: row.league_id }));
  return { draftsToStart, error: null as QueryError };
}

export async function findByLeagueId(leagueId: string): Promise<Result<Draft>> {
  const data = findRow<Draft>(TABLES.DRAFTS, (row) => row.league_id === leagueId);
  if (!data) return failure("Draft not found");
  return success(data);
}

export async function findActive(leagueId: string) {
  const data = findRow<Draft>(
    TABLES.DRAFTS,
    (row) => row.league_id === leagueId && row.status === "in_progress"
  );
  return { data, error: null as QueryError };
}

export async function update(draftId: string, updates: Partial<Draft>) {
  const previous = findRow<Draft>(TABLES.DRAFTS, (row) => row.id === draftId);
  const [data] = updateRows<Draft>(TABLES.DRAFTS, (row) => row.id === draftId, {
    ...updates,
    updated_at: nowIso(),
  });
  if (previous && data && previous.status !== "in_progress" && data.status === "in_progress") {
    updateRows<League>(TABLES.LEAGUES, (row) => row.id === data.league_id, {
      draft_status: "in_progress",
    });
  }
  if (previous && data && previous.status !== "completed" && data.status === "completed") {
    onDraftCompleted(data);
  }
  return {
    data: data ?? null,
    error: (data ? null : { message: "Draft not found" }) as QueryError,
  };
}

export async function start(draftId: string, firstUserId: string, pickDeadline: string) {
  const now = nowIso();
  return update(draftId, {
    status: "in_progress",
    scheduled_start: now,
    started_at: now,
    current_user_id: firstUserId,
    pick_deadline: pickDeadline,
    current_pick: 1,
    current_round: 1,
  });
}

export async function end(draftId: string) {
  return update(draftId, {
    status: "completed",
    ended_at: nowIso(),
  });
}

export async function updateScheduledStart(draftId: string, newScheduledStart: string) {
  return update(draftId, { scheduled_start: newScheduledStart });
}
