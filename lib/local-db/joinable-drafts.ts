import type { Draft, League } from "@/lib/types";
import {
  WAITING_ROOM_LEAD_MS,
  convertLocalToUTC,
  getNextDraftDateTimeInWaitingRoomWindow,
} from "@/app/league/[shortCode]/settings/utils/dateTimeUtils";
import type { LocalDatabase } from "./schema";
import { newId, nowIso } from "./ids";

export { WAITING_ROOM_LEAD_MS };

export const JOINABLE_LEAGUE_SHORT_CODES = ["JOIN01", "JOIN02"] as const;

export function isJoinableSeedLeague(
  league: Pick<League, "short_code"> | null | undefined
): boolean {
  const shortCode = league?.short_code ?? "";
  return (JOINABLE_LEAGUE_SHORT_CODES as readonly string[]).includes(shortCode);
}

export function scheduledStartInsideWaitingRoomWindow(
  nowMs: number = Date.now()
): string {
  const nextSlot = getNextDraftDateTimeInWaitingRoomWindow(new Date(nowMs));
  return convertLocalToUTC(nextSlot.date, nextSlot.time);
}

export function isScheduledStartInsideWaitingRoomWindow(
  scheduledStart: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!scheduledStart) return false;
  const startMs = new Date(scheduledStart).getTime();
  if (Number.isNaN(startMs)) return false;
  const msUntilStart = startMs - nowMs;
  return msUntilStart > 0 && msUntilStart <= WAITING_ROOM_LEAD_MS;
}

function joinableLeagues(db: LocalDatabase): League[] {
  return db.leagues.filter((league) => isJoinableSeedLeague(league));
}

function draftForLeague(db: LocalDatabase, leagueId: string): Draft | undefined {
  return db.drafts.find((draft) => draft.league_id === leagueId);
}

function createJoinableDraft(league: League, scheduledStart: string): Draft {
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
 * Ensure JOIN01/JOIN02 have a not-started draft whose start sits inside
 * the waiting-room lead time. Refresh when asked, or when the stored time
 * is missing or already outside that window.
 */
export function ensureJoinableLeagueDrafts(
  db: LocalDatabase,
  options: { refreshSchedule?: boolean; nowMs?: number } = {}
): boolean {
  const nowMs = options.nowMs ?? Date.now();
  const refreshSchedule = options.refreshSchedule ?? false;
  let changed = false;

  for (const league of joinableLeagues(db)) {
    if (!league.id) continue;
    const scheduledStart = scheduledStartInsideWaitingRoomWindow(nowMs);
    const existing = draftForLeague(db, league.id);

    if (!existing) {
      db.drafts.push(createJoinableDraft(league, scheduledStart));
      changed = true;
      continue;
    }

    if (existing.status !== "not_started") continue;

    const shouldRefresh =
      refreshSchedule ||
      !isScheduledStartInsideWaitingRoomWindow(existing.scheduled_start, nowMs);

    if (shouldRefresh && existing.scheduled_start !== scheduledStart) {
      existing.scheduled_start = scheduledStart;
      existing.updated_at = nowIso();
      changed = true;
    }
  }

  return changed;
}
