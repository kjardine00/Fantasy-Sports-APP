import profiles from "@/data/demo-seed/profiles.json";
import leagues from "@/data/demo-seed/leagues.json";
import leaguesMembers from "@/data/demo-seed/leagues_members.json";
import invites from "@/data/demo-seed/invites.json";
import drafts from "@/data/demo-seed/drafts.json";
import draftPicks from "@/data/demo-seed/draft_picks.json";
import rosters from "@/data/demo-seed/rosters.json";
import rosterSnapshots from "@/data/demo-seed/roster_snapshots.json";
import matchups from "@/data/demo-seed/matchups.json";
import trades from "@/data/demo-seed/trades.json";
import realTeams from "@/data/demo-seed/real_teams.json";
import players from "@/data/demo-seed/players.json";
import playerWeekly from "@/data/demo-seed/player_weekly.json";
import weeks from "@/data/demo-seed/weeks.json";
import demoMeta from "@/data/demo-seed/meta.json";
import type { DemoSeedMeta, LocalDatabase } from "./schema";
import { cloneDatabase, emptyDatabase } from "./schema";
import { ensureJoinableLeagueDrafts } from "./joinable-drafts";

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

type SeedMetaFile = {
  demo_auth_user_id: string;
  demo_profile_id: string;
  featured_league?: {
    id: string;
    short_code: string;
    current_week?: number;
    demo_member_role?: string;
  };
  draft_simulation_bot_auth_user_ids?: string[];
};

export function getDemoSeedMeta(): DemoSeedMeta {
  const meta = demoMeta as SeedMetaFile;
  return {
    authId: meta.demo_auth_user_id,
    profileId: meta.demo_profile_id,
    featuredLeagueId: meta.featured_league?.id ?? null,
    featuredLeagueShortCode: meta.featured_league?.short_code ?? null,
    currentWeek: meta.featured_league?.current_week ?? 7,
    botAuthUserIds: meta.draft_simulation_bot_auth_user_ids ?? [],
  };
}

/**
 * Load table-shaped JSON from data/demo-seed.
 * Missing tables such as draft_queues and api_matches start empty.
 */
export function loadSeedDatabase(): LocalDatabase {
  const db = emptyDatabase();
  db.profiles = asArray(profiles);
  db.leagues = asArray(leagues);
  db.leagues_members = asArray(leaguesMembers);
  db.invites = asArray(invites);
  db.drafts = asArray(drafts);
  db.draft_picks = asArray(draftPicks);
  db.draft_queues = [];
  db.rosters = asArray(rosters);
  db.roster_snapshots = asArray(rosterSnapshots);
  db.matchups = asArray(matchups);
  db.trades = asArray(trades);
  db.real_teams = asArray(realTeams);
  db.players = asArray(players);
  db.player_weekly = asArray(playerWeekly);
  db.weeks = asArray(weeks);
  db.api_matches = [];
  const seeded = cloneDatabase(db);
  ensureJoinableLeagueDrafts(seeded, { refreshSchedule: true });
  return seeded;
}
