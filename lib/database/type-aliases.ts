// lib/database/type-aliases.ts

import type { Database } from './types';

// Table row types
export type AdminSettings = Database['public']['Tables']['admin_settings']['Row'];
export type ApiMatch = Database['public']['Tables']['api_matches']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type League = Database['public']['Tables']['leagues']['Row'];
export type Draft = Database['public']['Tables']['drafts']['Row'];
export type DraftPick = Database['public']['Tables']['draft_picks']['Row'];
export type DraftQueue = Database['public']['Tables']['draft_queues']['Row'];
export type Invite = Database['public']['Tables']['invites']['Row'];
export type LeagueMember = Database['public']['Tables']['leagues_members']['Row'];
export type Matchup = Database['public']['Tables']['matchups']['Row'];
export type Player = Database['public']['Tables']['players']['Row'];
export type PlayerWeekly = Database['public']['Tables']['player_weekly']['Row'];
export type RealTeam = Database['public']['Tables']['real_teams']['Row'];
export type Roster = Database['public']['Tables']['rosters']['Row'];
export type RosterSnapshot = Database['public']['Tables']['roster_snapshots']['Row'];
export type Trade = Database['public']['Tables']['trades']['Row'];
export type Week = Database['public']['Tables']['weeks']['Row'];

// Insert types
export type AdminSettingsInsert = Database['public']['Tables']['admin_settings']['Insert'];
export type ApiMatchInsert = Database['public']['Tables']['api_matches']['Insert'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type LeagueInsert = Database['public']['Tables']['leagues']['Insert'];
export type DraftInsert = Database['public']['Tables']['drafts']['Insert'];
export type DraftPickInsert = Database['public']['Tables']['draft_picks']['Insert'];
export type DraftQueueInsert = Database['public']['Tables']['draft_queues']['Insert'];
export type InviteInsert = Database['public']['Tables']['invites']['Insert'];
export type LeagueMemberInsert = Database['public']['Tables']['leagues_members']['Insert'];
export type MatchupInsert = Database['public']['Tables']['matchups']['Insert'];
export type PlayerInsert = Database['public']['Tables']['players']['Insert'];
export type PlayerWeeklyInsert = Database['public']['Tables']['player_weekly']['Insert'];
export type RealTeamInsert = Database['public']['Tables']['real_teams']['Insert'];
export type RosterInsert = Database['public']['Tables']['rosters']['Insert'];
export type RosterSnapshotInsert = Database['public']['Tables']['roster_snapshots']['Insert'];
export type TradeInsert = Database['public']['Tables']['trades']['Insert'];
export type WeekInsert = Database['public']['Tables']['weeks']['Insert'];

// Update types
export type AdminSettingsUpdate = Database['public']['Tables']['admin_settings']['Update'];
export type ApiMatchUpdate = Database['public']['Tables']['api_matches']['Update'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export type LeagueUpdate = Database['public']['Tables']['leagues']['Update'];
export type DraftUpdate = Database['public']['Tables']['drafts']['Update'];
export type DraftPickUpdate = Database['public']['Tables']['draft_picks']['Update'];
export type DraftQueueUpdate = Database['public']['Tables']['draft_queues']['Update'];
export type InviteUpdate = Database['public']['Tables']['invites']['Update'];
export type LeagueMemberUpdate = Database['public']['Tables']['leagues_members']['Update'];
export type MatchupUpdate = Database['public']['Tables']['matchups']['Update'];
export type PlayerUpdate = Database['public']['Tables']['players']['Update'];
export type PlayerWeeklyUpdate = Database['public']['Tables']['player_weekly']['Update'];
export type RealTeamUpdate = Database['public']['Tables']['real_teams']['Update'];
export type RosterUpdate = Database['public']['Tables']['rosters']['Update'];
export type RosterSnapshotUpdate = Database['public']['Tables']['roster_snapshots']['Update'];
export type TradeUpdate = Database['public']['Tables']['trades']['Update'];
export type WeekUpdate = Database['public']['Tables']['weeks']['Update'];

// RPC function types
export type AutoPickArgs = Database['public']['Functions']['auto_pick']['Args'];
export type AutoPickReturns = Database['public']['Functions']['auto_pick']['Returns'];