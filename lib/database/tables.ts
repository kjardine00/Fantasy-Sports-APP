/**
 * Database table names
 * Single source of truth for all table references
 */

export const TABLES = {
    API_MATCHES: "api_matches",
    DRAFT_PICKS: "draft_picks",
    DRAFT_QUEUES: "draft_queues",
    DRAFTS: "drafts",
    INVITES: "invites",
    LEAGUES: "leagues",
    LEAGUES_MEMBERS: "leagues_members",
    MATCHUPS: "matchups",
    PLAYER_WEEKLY: "player_weekly",
    PLAYERS: "players",
    PROFILES: "profiles",
    REAL_TEAMS: "real_teams",
    ROSTER_SNAPSHOTS: "roster_snapshots",
    ROSTERS: "rosters",
    WEEKS: "weeks",
    TRADES: "trades",
} as const;

export type TableName = typeof TABLES[keyof typeof TABLES];