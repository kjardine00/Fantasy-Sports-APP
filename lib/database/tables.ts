/**
 * Database table names
 * Single source of truth for all table references
 */

export const TABLES = {
    INVITES: "invites",
    LEAGUES: "leagues",
    LEAGUES_MEMBERS: "leagues_members",
    MATCHUPS: "matchups",
    PLAYERS: "players",
    PROFILES: "profiles",
    ROSTERS: "rosters",
    ROSTER_SNAPSHOTS: "roster_snapshots",
    WEEKS: "weeks",
    TRADES: "trades",
    DRAFTS: "drafts",
    DRAFT_PICKS: "draft_picks",
    DRAFT_QUEUES: "draft_queues",
    REAL_TEAMS: "real_teams",
} as const;

export type TableName = typeof TABLES[keyof typeof TABLES];