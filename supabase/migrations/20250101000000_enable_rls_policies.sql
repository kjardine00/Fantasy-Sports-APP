-- Migration: Enable RLS and create policies for all tables
-- Generated based on codebase analysis
-- Date: 2025-01-01

-- ============================================
-- DROP EXISTING POLICIES (Clean Slate)
-- ============================================
-- Drop all existing RLS policies to start fresh

DO $$ 
DECLARE
    r RECORD;
BEGIN
    -- Drop all policies from all tables
    FOR r IN (
        SELECT schemaname, tablename, policyname 
        FROM pg_policies 
        WHERE schemaname = 'public'
    ) LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', 
            r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- Drop existing helper functions if they exist
DROP FUNCTION IF EXISTS is_league_member(uuid, uuid);
DROP FUNCTION IF EXISTS is_league_owner(uuid, uuid);
DROP FUNCTION IF EXISTS is_commissioner(uuid, uuid);
DROP FUNCTION IF EXISTS get_user_id();

-- ============================================
-- CREATE HELPER FUNCTIONS
-- ============================================

-- Helper function to check if user is a league member
CREATE OR REPLACE FUNCTION is_league_member(p_league_id uuid, p_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM leagues_members
    WHERE league_id = p_league_id
      AND user_id = p_user_id
      AND status != 'Deleted'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user is league owner
CREATE OR REPLACE FUNCTION is_league_owner(p_league_id uuid, p_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM leagues
    WHERE id = p_league_id
      AND owner_id = p_user_id
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user is commissioner
CREATE OR REPLACE FUNCTION is_commissioner(p_league_id uuid, p_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM leagues_members
    WHERE league_id = p_league_id
      AND user_id = p_user_id
      AND role = 'commissioner'
      AND status != 'Deleted'
  );
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to get user_id from auth.uid()
CREATE OR REPLACE FUNCTION get_user_id()
RETURNS uuid AS $$
  SELECT auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================
-- PROFILES
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth_id = auth.uid());

-- League members can read profiles of other members in their leagues
-- This allows displaying manager names in the members table
CREATE POLICY "League members can read profiles of other league members"
  ON profiles FOR SELECT
  USING (
    -- Check if the profile's auth_id belongs to a user in a league where current user is also a member
    EXISTS (
      SELECT 1 FROM leagues_members lm1
      INNER JOIN leagues_members lm2 ON lm1.league_id = lm2.league_id
      WHERE lm1.user_id = auth_id
        AND lm2.user_id = get_user_id()
        AND lm1.status != 'Deleted'
        AND lm2.status != 'Deleted'
    )
  );

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth_id = auth.uid());

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth_id = auth.uid())
  WITH CHECK (auth_id = auth.uid());

-- ============================================
-- LEAGUES
-- ============================================
ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;

-- Anyone can read public leagues, members can read their leagues
CREATE POLICY "Users can read public leagues or their leagues"
  ON leagues FOR SELECT
  USING (
    is_public = true
    OR is_league_member(id, get_user_id())
    OR owner_id = get_user_id()
  );

-- Users can create leagues (they become owner)
CREATE POLICY "Users can create leagues"
  ON leagues FOR INSERT
  WITH CHECK (owner_id = get_user_id());

-- Only owners can update their leagues
CREATE POLICY "Owners can update their leagues"
  ON leagues FOR UPDATE
  USING (owner_id = get_user_id())
  WITH CHECK (owner_id = get_user_id());

-- Only owners can delete their leagues
CREATE POLICY "Owners can delete their leagues"
  ON leagues FOR DELETE
  USING (owner_id = get_user_id());

-- ============================================
-- LEAGUES_MEMBERS
-- ============================================
ALTER TABLE leagues_members ENABLE ROW LEVEL SECURITY;

-- Members can read all members of leagues they're in
-- This allows members to see other members' data in the same league
-- Also allows reading member counts for public leagues (for join page)
CREATE POLICY "Members can read league members"
  ON leagues_members FOR SELECT
  USING (
    -- User is a member of this league (can see all members in the league)
    is_league_member(league_id, get_user_id())
    -- OR user is the owner of this league
    OR is_league_owner(league_id, get_user_id())
    -- OR user is viewing their own membership record
    OR user_id = get_user_id()
    -- OR league is public (allows counting members for public league listings)
    OR EXISTS (
      SELECT 1 FROM leagues
      WHERE id = league_id
        AND is_public = true
    )
  );

-- Users can insert themselves as members (for joining)
-- Owners/commissioners can insert members
CREATE POLICY "Users can join leagues or owners can add members"
  ON leagues_members FOR INSERT
  WITH CHECK (
    user_id = get_user_id()
    OR is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- Users can update their own membership, owners/commissioners can update any
CREATE POLICY "Users can update membership"
  ON leagues_members FOR UPDATE
  USING (
    user_id = get_user_id()
    OR is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  )
  WITH CHECK (
    user_id = get_user_id()
    OR is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- Users can delete their own membership, owners can delete any
CREATE POLICY "Users can leave leagues or owners can remove members"
  ON leagues_members FOR DELETE
  USING (
    user_id = get_user_id()
    OR is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- ============================================
-- ROSTERS
-- ============================================
ALTER TABLE rosters ENABLE ROW LEVEL SECURITY;

-- Users can read rosters in their leagues
CREATE POLICY "Users can read rosters in their leagues"
  ON rosters FOR SELECT
  USING (is_league_member(league_id, get_user_id()));

-- Users can insert rosters for themselves in their leagues
CREATE POLICY "Users can insert their own rosters"
  ON rosters FOR INSERT
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can update their own rosters, but not when locked
-- Note: The app should prevent updates when locked_for_week matches active week
CREATE POLICY "Users can update their own rosters if not locked"
  ON rosters FOR UPDATE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
    -- Additional check: not locked for active week (handled by app logic)
  )
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can delete their own rosters
CREATE POLICY "Users can delete their own rosters"
  ON rosters FOR DELETE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- ============================================
-- ROSTER_SNAPSHOTS
-- ============================================
ALTER TABLE roster_snapshots ENABLE ROW LEVEL SECURITY;

-- Users can read snapshots in their leagues
CREATE POLICY "Users can read roster snapshots in their leagues"
  ON roster_snapshots FOR SELECT
  USING (is_league_member(league_id, get_user_id()));

-- Only system/triggers can insert snapshots (via service role)
-- For now, allow users to upsert their own snapshots (used by app)
CREATE POLICY "Users can upsert their own roster snapshots"
  ON roster_snapshots FOR INSERT
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Only system can update snapshots (immutable after creation)
-- Allow users to update their own (for app flexibility)
CREATE POLICY "Users can update their own roster snapshots"
  ON roster_snapshots FOR UPDATE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can delete their own snapshots
CREATE POLICY "Users can delete their own roster snapshots"
  ON roster_snapshots FOR DELETE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- ============================================
-- DRAFTS
-- ============================================
ALTER TABLE drafts ENABLE ROW LEVEL SECURITY;

-- Members can read drafts for their leagues
CREATE POLICY "Members can read drafts for their leagues"
  ON drafts FOR SELECT
  USING (is_league_member(league_id, get_user_id()));

-- Owners can create drafts for their leagues
CREATE POLICY "Owners can create drafts"
  ON drafts FOR INSERT
  WITH CHECK (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- Owners/commissioners can update drafts
CREATE POLICY "Owners can update drafts"
  ON drafts FOR UPDATE
  USING (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  )
  WITH CHECK (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- Owners can delete drafts
CREATE POLICY "Owners can delete drafts"
  ON drafts FOR DELETE
  USING (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- ============================================
-- DRAFT_PICKS
-- ============================================
ALTER TABLE draft_picks ENABLE ROW LEVEL SECURITY;

-- Members can read draft picks for their leagues
CREATE POLICY "Members can read draft picks for their leagues"
  ON draft_picks FOR SELECT
  USING (is_league_member(league_id, get_user_id()));

-- Users can create picks for themselves (when it's their turn)
-- System can create picks via service role
CREATE POLICY "Users can create their own draft picks"
  ON draft_picks FOR INSERT
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Only system should update picks (via service role)
-- For flexibility, allow users to update their own picks
CREATE POLICY "Users can update their own draft picks"
  ON draft_picks FOR UPDATE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Only system should delete picks
-- For flexibility, allow users to delete their own picks
CREATE POLICY "Users can delete their own draft picks"
  ON draft_picks FOR DELETE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- ============================================
-- DRAFT_QUEUES
-- ============================================
ALTER TABLE draft_queues ENABLE ROW LEVEL SECURITY;

-- Users can read their own queues, members can read queues in their leagues
CREATE POLICY "Users can read queues in their leagues"
  ON draft_queues FOR SELECT
  USING (is_league_member(league_id, get_user_id()));

-- Users can insert into their own queues
CREATE POLICY "Users can insert into their own queues"
  ON draft_queues FOR INSERT
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can update their own queues
CREATE POLICY "Users can update their own queues"
  ON draft_queues FOR UPDATE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can delete from their own queues
CREATE POLICY "Users can delete from their own queues"
  ON draft_queues FOR DELETE
  USING (
    user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- ============================================
-- INVITES
-- ============================================
ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

-- Members can read invites for their leagues
-- Anyone can read pending invites (for validation and joining)
-- This allows token-based invite validation and public league joining
CREATE POLICY "Users can read invites for their leagues or pending invites"
  ON invites FOR SELECT
  USING (
    is_league_member(league_id, get_user_id())
    OR is_league_owner(league_id, get_user_id())
    -- Allow reading any pending invite (for token validation and joining)
    -- The app logic will validate if the user can actually join
    OR status = 'pending'
    -- Also allow reading invites for public leagues (for join page)
    OR EXISTS (
      SELECT 1 FROM leagues
      WHERE id = league_id
        AND is_public = true
    )
  );

-- Owners/commissioners can create invites
CREATE POLICY "Owners can create invites"
  ON invites FOR INSERT
  WITH CHECK (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
    OR invited_by = get_user_id()
  );

-- Owners/commissioners can update invites
-- Also allow updating current_uses for pending invites (for public league joining)
CREATE POLICY "Owners can update invites"
  ON invites FOR UPDATE
  USING (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
    -- Allow updating current_uses for pending invites (for public league joining)
    -- This allows users to increment usage when joining public leagues
    OR (status = 'pending' AND EXISTS (
      SELECT 1 FROM leagues
      WHERE id = league_id
        AND is_public = true
    ))
  )
  WITH CHECK (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
    -- Allow updating current_uses for pending invites (for public league joining)
    -- Status must remain 'pending' after update (we're only updating current_uses)
    OR (status = 'pending' AND EXISTS (
      SELECT 1 FROM leagues
      WHERE id = league_id
        AND is_public = true
    ))
  );

-- Owners/commissioners can delete invites
CREATE POLICY "Owners can delete invites"
  ON invites FOR DELETE
  USING (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- ============================================
-- MATCHUPS
-- ============================================
ALTER TABLE matchups ENABLE ROW LEVEL SECURITY;

-- Members can read matchups for their leagues
CREATE POLICY "Members can read matchups for their leagues"
  ON matchups FOR SELECT
  USING (
    is_league_member(league_id, get_user_id())
    OR user1_id = get_user_id()
    OR user2_id = get_user_id()
  );

-- System creates matchups (via service role)
-- For flexibility, allow league members to create matchups
CREATE POLICY "Members can create matchups"
  ON matchups FOR INSERT
  WITH CHECK (
    is_league_member(league_id, get_user_id())
    AND (user1_id = get_user_id() OR user2_id = get_user_id())
  );

-- System updates matchups (via service role)
-- For flexibility, allow updates
CREATE POLICY "Members can update matchups"
  ON matchups FOR UPDATE
  USING (is_league_member(league_id, get_user_id()))
  WITH CHECK (is_league_member(league_id, get_user_id()));

-- System deletes matchups (via service role)
-- For flexibility, allow owners to delete
CREATE POLICY "Owners can delete matchups"
  ON matchups FOR DELETE
  USING (
    is_league_owner(league_id, get_user_id())
    OR is_commissioner(league_id, get_user_id())
  );

-- ============================================
-- TRADES
-- ============================================
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

-- Users can read trades they're involved in
CREATE POLICY "Users can read their trades"
  ON trades FOR SELECT
  USING (
    from_user_id = get_user_id()
    OR to_user_id = get_user_id()
    OR is_league_member(league_id, get_user_id())
  );

-- Users can create trades
CREATE POLICY "Users can create trades"
  ON trades FOR INSERT
  WITH CHECK (
    from_user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  );

-- Users can update trades they're involved in
CREATE POLICY "Users can update their trades"
  ON trades FOR UPDATE
  USING (
    from_user_id = get_user_id()
    OR to_user_id = get_user_id()
  )
  WITH CHECK (
    from_user_id = get_user_id()
    OR to_user_id = get_user_id()
  );

-- Users can delete trades they're involved in
CREATE POLICY "Users can delete their trades"
  ON trades FOR DELETE
  USING (
    from_user_id = get_user_id()
    OR to_user_id = get_user_id()
  );

-- ============================================
-- PLAYERS (Read-only for users)
-- ============================================
ALTER TABLE players ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read players
CREATE POLICY "Authenticated users can read players"
  ON players FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only system can insert/update/delete (via service role)
-- No policies for INSERT/UPDATE/DELETE - handled by service role

-- ============================================
-- REAL_TEAMS (Read-only for users)
-- ============================================
ALTER TABLE real_teams ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read real teams
CREATE POLICY "Authenticated users can read real teams"
  ON real_teams FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only system can insert/update/delete (via service role)

-- ============================================
-- PLAYER_WEEKLY (Read-only for users)
-- ============================================
ALTER TABLE player_weekly ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read player weekly stats
CREATE POLICY "Authenticated users can read player weekly"
  ON player_weekly FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only system can insert/update/delete (via service role)

-- ============================================
-- WEEKS (Read-only for users)
-- ============================================
ALTER TABLE weeks ENABLE ROW LEVEL SECURITY;

-- All authenticated users can read weeks
CREATE POLICY "Authenticated users can read weeks"
  ON weeks FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only system can insert/update/delete (via service role)
