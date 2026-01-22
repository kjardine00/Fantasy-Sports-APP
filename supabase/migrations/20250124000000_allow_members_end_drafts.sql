-- Allow league members to end drafts when they are complete
-- This allows the draft completion logic to work without service role
-- Date: 2025-01-24

CREATE POLICY "Members can end completed drafts"
  ON drafts FOR UPDATE
  USING (
    status = 'in_progress'
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    status = 'completed'::draft_status_enum
    AND is_league_member(league_id, get_user_id())
  );
