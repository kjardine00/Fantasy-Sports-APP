import type { Draft, League, LeagueMember, Matchup, Roster } from "@/lib/types";
import { newId, nowIso } from "./ids";
import { getDatabase, persistDatabase } from "./store";

function activeMembers(leagueId: string): LeagueMember[] {
  return getDatabase().leagues_members.filter(
    (member) => member.league_id === leagueId && member.status !== "Deleted"
  );
}

export function refreshLeagueMemberCounts(leagueId: string): void {
  const db = getDatabase();
  const league = db.leagues.find((row) => row.id === leagueId);
  if (!league) return;
  const joined = activeMembers(leagueId).filter(
    (member) => member.status === "Joined" || member.status == null
  ).length;
  league.joined_members = joined;
  league.is_full = joined >= (league.number_of_teams ?? 0);
  league.updated_at = nowIso();
}

export function convertDraftPicksToRosters(draftId: string): void {
  const db = getDatabase();
  const draft = db.drafts.find((row) => row.id === draftId);
  if (!draft || draft.status !== "completed") return;

  const picks = db.draft_picks
    .filter((pick) => pick.draft_id === draftId)
    .sort((a, b) => a.pick_number - b.pick_number);

  for (const pick of picks) {
    const exists = db.rosters.some(
      (roster) =>
        roster.league_id === pick.league_id &&
        roster.user_id === pick.user_id &&
        roster.player_id === pick.player_id
    );
    if (exists) continue;
    const roster: Roster = {
      id: newId(),
      league_id: pick.league_id,
      user_id: pick.user_id,
      player_id: pick.player_id,
      round: pick.round,
      pick_number: pick.pick_number,
      slot_role: "Bench",
      slot_number: null,
      locked: false,
      locked_at: null,
      locked_for_week: null,
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    db.rosters.push(roster);
  }
}

function rotateMembers(members: string[], weekIndex: number): string[] {
  if (members.length <= 1) return members;
  const rotated = [members[0]];
  const rest = members.slice(1);
  const offset = weekIndex % rest.length;
  for (let i = 0; i < rest.length; i++) {
    rotated.push(rest[(i + offset) % rest.length]);
  }
  return rotated;
}

export function generateLeagueMatchups(leagueId: string): void {
  const db = getDatabase();
  const league = db.leagues.find((row) => row.id === leagueId);
  if (!league) return;
  if (db.matchups.some((matchup) => matchup.league_id === leagueId)) return;

  const members = activeMembers(leagueId)
    .map((member) => member.user_id)
    .sort();
  if (members.length < 2) return;

  const currentWeek =
    db.weeks.reduce((max, week) => Math.max(max, week.week_number), 0) || 7;
  if (league.start_week == null) {
    league.start_week = Math.min(currentWeek + 1, 7);
  }
  const startWeek = league.start_week ?? 1;
  const endWeek = Math.min(startWeek + 6, 7);
  const hasBye = members.length % 2 === 1;
  const padded = hasBye ? [...members, "BYE"] : members;

  for (let week = startWeek; week <= endWeek; week++) {
    const rotated = rotateMembers(padded, week - startWeek);
    for (let i = 0; i < rotated.length / 2; i++) {
      const user1 = rotated[i];
      const user2 = rotated[rotated.length - 1 - i];
      if (user1 === "BYE" || user2 === "BYE") continue;
      const matchup: Matchup = {
        id: newId(),
        league_id: leagueId,
        user1_id: user1,
        user2_id: user2,
        user1_score: 0,
        user2_score: 0,
        week_number: week,
        winner_id: null,
        created_at: nowIso(),
        updated_at: nowIso(),
      };
      db.matchups.push(matchup);
    }
  }
}

export function onDraftCompleted(draft: Draft): void {
  const db = getDatabase();
  const league = db.leagues.find((row) => row.id === draft.league_id);
  if (league) {
    league.draft_status = "completed";
    league.updated_at = nowIso();
  }
  convertDraftPicksToRosters(draft.id);
  generateLeagueMatchups(draft.league_id);
  persistDatabase();
}

export function onLeagueDraftStatusCompleted(league: League): void {
  if (league.draft_status !== "completed") return;
  generateLeagueMatchups(league.id);
  persistDatabase();
}

export function removePlayerFromAllQueues(draftId: string, playerId: string): void {
  const db = getDatabase();
  db.draft_queues = db.draft_queues.filter(
    (queue) => !(queue.draft_id === draftId && queue.player_id === playerId)
  );
}
