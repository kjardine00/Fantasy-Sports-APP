-- Allow league members to update active drafts when it's their turn
-- This is needed so that when a user makes a pick, advancePick() can update
-- the draft to advance to the next pick and reset the deadline
-- NOTE: This policy was updated in migration 20250122000002_fix_members_update_draft_policy.sql
-- to use status = 'in_progress' instead of is_active = true

CREATE POLICY "Members can update active drafts on their turn"
  ON drafts FOR UPDATE
  USING (
    is_active = true
    AND current_user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    is_active = true
    AND is_league_member(league_id, get_user_id())
  );
