import type {
  ApiMatch,
  Draft,
  DraftPick,
  DraftQueue,
  Invite,
  League,
  LeagueMember,
  Matchup,
  Player,
  PlayerWeekly,
  Profile,
  RealTeam,
  Roster,
  RosterSnapshot,
  Trade,
  Week,
} from "@/lib/types";

export const SEED_TABLES = [
  "profiles",
  "leagues",
  "leagues_members",
  "invites",
  "drafts",
  "draft_picks",
  "draft_queues",
  "rosters",
  "roster_snapshots",
  "matchups",
  "trades",
  "real_teams",
  "players",
  "player_weekly",
  "weeks",
  "api_matches",
] as const;

export type SeedTableName = (typeof SEED_TABLES)[number];

export type LocalDatabase = {
  profiles: Profile[];
  leagues: League[];
  leagues_members: LeagueMember[];
  invites: Invite[];
  drafts: Draft[];
  draft_picks: DraftPick[];
  draft_queues: DraftQueue[];
  rosters: Roster[];
  roster_snapshots: RosterSnapshot[];
  matchups: Matchup[];
  trades: Trade[];
  real_teams: RealTeam[];
  players: Player[];
  player_weekly: PlayerWeekly[];
  weeks: Week[];
  api_matches: ApiMatch[];
};

export type DemoSeedMeta = {
  authId: string;
  profileId: string;
  featuredLeagueId: string | null;
  featuredLeagueShortCode: string | null;
  currentWeek: number;
  botAuthUserIds: string[];
};

export function emptyDatabase(): LocalDatabase {
  return {
    profiles: [],
    leagues: [],
    leagues_members: [],
    invites: [],
    drafts: [],
    draft_picks: [],
    draft_queues: [],
    rosters: [],
    roster_snapshots: [],
    matchups: [],
    trades: [],
    real_teams: [],
    players: [],
    player_weekly: [],
    weeks: [],
    api_matches: [],
  };
}

export function cloneDatabase(db: LocalDatabase): LocalDatabase {
  return JSON.parse(JSON.stringify(db)) as LocalDatabase;
}

export function normalizeDatabase(value: Partial<LocalDatabase> | null | undefined): LocalDatabase {
  const empty = emptyDatabase();
  if (!value) return empty;
  return {
    profiles: value.profiles ?? empty.profiles,
    leagues: value.leagues ?? empty.leagues,
    leagues_members: value.leagues_members ?? empty.leagues_members,
    invites: value.invites ?? empty.invites,
    drafts: value.drafts ?? empty.drafts,
    draft_picks: value.draft_picks ?? empty.draft_picks,
    draft_queues: value.draft_queues ?? empty.draft_queues,
    rosters: value.rosters ?? empty.rosters,
    roster_snapshots: value.roster_snapshots ?? empty.roster_snapshots,
    matchups: value.matchups ?? empty.matchups,
    trades: value.trades ?? empty.trades,
    real_teams: value.real_teams ?? empty.real_teams,
    players: value.players ?? empty.players,
    player_weekly: value.player_weekly ?? empty.player_weekly,
    weeks: value.weeks ?? empty.weeks,
    api_matches: value.api_matches ?? empty.api_matches,
  };
}
