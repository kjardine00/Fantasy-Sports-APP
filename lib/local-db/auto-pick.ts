import { getDatabase } from "./store";
import { getDemoSeedMeta } from "./seed";

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function randomBotPickDelayMs(): number {
  return 2000 + Math.floor(Math.random() * 2000);
}

export function pickPlayerForUser(draftId: string, userId: string): string | null {
  const db = getDatabase();
  const drafted = new Set(
    db.draft_picks.filter((pick) => pick.draft_id === draftId).map((pick) => pick.player_id)
  );

  const queue = db.draft_queues
    .filter((item) => item.draft_id === draftId && item.user_id === userId)
    .sort((a, b) => a.rank - b.rank);

  for (const item of queue) {
    if (!drafted.has(item.player_id)) return item.player_id;
  }

  const available = db.players.find((player) => !drafted.has(player.id));
  return available?.id ?? null;
}

export function shouldAutoPickCurrentUser(userId: string | null | undefined): boolean {
  if (!userId) return false;
  const demoId = getDemoSeedMeta().authId;
  return userId !== demoId;
}

export function scheduleBotAutoPick(
  draftId: string,
  runPick: () => Promise<void>
): void {
  const existing = pendingTimers.get(draftId);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(() => {
    pendingTimers.delete(draftId);
    void runPick();
  }, randomBotPickDelayMs());
  pendingTimers.set(draftId, timer);
}

export function cancelBotAutoPick(draftId: string): void {
  const existing = pendingTimers.get(draftId);
  if (existing) {
    clearTimeout(existing);
    pendingTimers.delete(draftId);
  }
}
