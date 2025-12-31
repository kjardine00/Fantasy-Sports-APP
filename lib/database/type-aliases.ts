// lib/database/type-aliases.ts

import type { Database } from './types';

// Table row types
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type League = Database['public']['Tables']['leagues']['Row'];
export type Draft = Database['public']['Tables']['drafts']['Row'];
export type DraftPick = Database['public']['Tables']['draft_picks']['Row'];
export type DraftQueue = Database['public']['Tables']['draft_queues']['Row'];
export type Invite = Database['public']['Tables']['invites']['Row'];
export type LeagueMember = Database['public']['Tables']['leagues_members']['Row'];
export type Player = Database['public']['Tables']['players']['Row'];
export type RealTeam = Database['public']['Tables']['real_teams']['Row'];
export type Roster = Database['public']['Tables']['rosters']['Row'];
export type RosterSnapshot = Database['public']['Tables']['roster_snapshots']['Row'];
export type Matchup = Database['public']['Tables']['matchups']['Row'];
export type Trade = Database['public']['Tables']['trades']['Row'];
export type Week = Database['public']['Tables']['weeks']['Row'];

// Insert types
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type LeagueInsert = Database['public']['Tables']['leagues']['Insert'];
export type DraftInsert = Database['public']['Tables']['drafts']['Insert'];
export type DraftPickInsert = Database['public']['Tables']['draft_picks']['Insert'];
export type DraftQueueInsert = Database['public']['Tables']['draft_queues']['Insert'];
export type InviteInsert = Database['public']['Tables']['invites']['Insert'];
export type LeagueMemberInsert = Database['public']['Tables']['leagues_members']['Insert'];
export type RosterInsert = Database['public']['Tables']['rosters']['Insert'];
// ... add Insert types for all tables you use

// Update types
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];
export type LeagueUpdate = Database['public']['Tables']['leagues']['Update'];
export type DraftUpdate = Database['public']['Tables']['drafts']['Update'];
export type InviteUpdate = Database['public']['Tables']['invites']['Update'];
export type LeagueMemberUpdate = Database['public']['Tables']['leagues_members']['Update'];
export type RosterUpdate = Database['public']['Tables']['rosters']['Update'];
// ... add Update types for all tables you use

// RPC function types
export type AutoPickArgs = Database['public']['Functions']['auto_pick']['Args'];
export type AutoPickReturns = Database['public']['Functions']['auto_pick']['Returns'];