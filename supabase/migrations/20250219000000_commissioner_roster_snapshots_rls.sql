-- Migration: Allow commissioners to insert/update roster_snapshots for any league member
-- Enables "Set Random Lineup" for another team as commissioner

-- Commissioners can insert roster snapshots for any member in their league
CREATE POLICY "Commissioners can insert roster snapshots for league members"
  ON roster_snapshots FOR INSERT
  WITH CHECK (
    is_commissioner(league_id, get_user_id())
    AND is_league_member(league_id, user_id)
  );

-- Commissioners can update roster snapshots for any member in their league
CREATE POLICY "Commissioners can update roster snapshots for league members"
  ON roster_snapshots FOR UPDATE
  USING (
    is_commissioner(league_id, get_user_id())
    AND is_league_member(league_id, user_id)
  )
  WITH CHECK (
    is_commissioner(league_id, get_user_id())
    AND is_league_member(league_id, user_id)
  );
