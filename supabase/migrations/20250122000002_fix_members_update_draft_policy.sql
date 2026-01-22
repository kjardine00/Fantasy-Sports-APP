-- Fix the RLS policy to allow members to update active drafts
-- The old policy used is_active = true, but the table now uses status = 'in_progress'
-- Date: 2025-01-22

-- Drop the old policy if it exists (in case it was created with old column name)
DROP POLICY IF EXISTS "Members can update active drafts on their turn" ON drafts;

-- Create the policy with the correct column name
CREATE POLICY "Members can update active drafts on their turn"
  ON drafts FOR UPDATE
  USING (
    status = 'in_progress'
    AND current_user_id = get_user_id()
    AND is_league_member(league_id, get_user_id())
  )
  WITH CHECK (
    status = 'in_progress'
    AND is_league_member(league_id, get_user_id())
  );
