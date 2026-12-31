import { seedOtherManagersForLeague } from "./bot-managers";
import {
  ensureJoinableLeagueDrafts,
  isJoinableSeedLeague,
} from "./joinable-drafts";
import { getDatabase, persistDatabase } from "./store";

/**
 * After a visitor joins JOIN01 or JOIN02, fill the remaining manager slots
 * and refresh the draft start so the league page can offer the waiting room.
 */
export function prepareJoinableLeagueAfterJoin(leagueId: string): void {
  const db = getDatabase();
  const league = db.leagues.find((row) => row.id === leagueId);
  if (!league || !isJoinableSeedLeague(league)) return;

  seedOtherManagersForLeague(leagueId, league.number_of_teams ?? 0);
  ensureJoinableLeagueDrafts(getDatabase(), { refreshSchedule: true });
  persistDatabase();
}
