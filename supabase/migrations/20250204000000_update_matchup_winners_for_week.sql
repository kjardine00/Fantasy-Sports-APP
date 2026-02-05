-- Migration: Update matchup winners from scores for a given week
-- Date: 2025-02-04
-- Description: Adds a SECURITY DEFINER function to set winner_id on matchups
--              for a given week_number based on user1_score vs user2_score.
--              - user1_score > user2_score -> winner_id = user1_id
--              - user2_score > user1_score -> winner_id = user2_id
--              - Tie (equal scores) -> winner_id = null
--              - Bye (user2_id is null): winner_id = user1_id when user1_score is set

CREATE OR REPLACE FUNCTION update_matchup_winners_for_week(p_week_number integer)
RETURNS integer
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_updated integer := 0;
BEGIN
  UPDATE matchups m
  SET
    winner_id = CASE
      WHEN m.user2_id IS NULL THEN
        -- Bye week: user1 wins if they have a score
        CASE WHEN m.user1_score IS NOT NULL THEN m.user1_id ELSE NULL END
      WHEN m.user1_score IS NULL OR m.user2_score IS NULL THEN
        -- Missing score: leave winner unchanged
        m.winner_id
      WHEN m.user1_score > m.user2_score THEN
        m.user1_id
      WHEN m.user2_score > m.user1_score THEN
        m.user2_id
      ELSE
        NULL  -- tie
    END,
    updated_at = now()
  WHERE m.week_number = p_week_number;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated;
END;
$$;
