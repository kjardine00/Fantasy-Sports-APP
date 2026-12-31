import type { Draft, League } from "@/lib/types";
import { scheduledStartInsideWaitingRoomWindow } from "./joinable-drafts";
import { newId, nowIso } from "./ids";
import { getDatabase, persistDatabase } from "./store";

function createScheduledDraft(league: League, scheduledStart: string): Draft {
  const now = nowIso();
  return {
    id: newId(),
    league_id: league.id!,
    status: "not_started",
    current_pick: 1,
    current_round: 1,
    current_user_id: null,
    draft_order_type: "snake",
    total_rounds: league.roster_size ?? 10,
    pick_time_limit_seconds: 90,
    scheduled_start: scheduledStart,
    started_at: null,
    ended_at: null,
    pick_deadline: null,
    created_at: now,
    updated_at: now,
  };
}

/**
 * After a visitor creates a league, schedule its draft on the next
 * 15-minute slot inside the waiting-room window, matching JOIN01/JOIN02.
 */
export function scheduleCreatedLeagueDraft(league: League): Draft | null {
  if (!league.id) return null;

  const db = getDatabase();
  const existing = db.drafts.find((draft) => draft.league_id === league.id);
  if (existing) return existing;

  const draft = createScheduledDraft(
    league,
    scheduledStartInsideWaitingRoomWindow()
  );
  db.drafts.push(draft);
  persistDatabase();
  return draft;
}
