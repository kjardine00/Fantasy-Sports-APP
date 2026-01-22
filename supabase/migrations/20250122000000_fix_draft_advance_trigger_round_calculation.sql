-- Fix the trigger_advance_draft_on_pick function to use correct round calculation
-- The bug: Integer division truncates, causing incorrect round calculation
-- Date: 2025-01-22

-- Drop and recreate the trigger function with correct round calculation
CREATE OR REPLACE FUNCTION trigger_advance_draft_on_pick()
RETURNS TRIGGER AS $$
DECLARE
  v_draft_id uuid := NEW.draft_id;
  v_league_id uuid := NEW.league_id;
  v_next_pick int;
  v_member_count int;
  v_next_round int;
  v_index_in_round int;
  v_target_order int;
  v_next_user uuid;
  v_draft_order_type text;
  v_position_in_round int; -- 0-based position in round
  v_pick_time_limit int;
  v_next_deadline timestamptz;
BEGIN
  -- load current draft and type
  SELECT current_pick, current_round, draft_order_type, pick_time_limit_seconds
  INTO v_next_pick, v_next_round, v_draft_order_type, v_pick_time_limit
  FROM public.drafts
  WHERE id = v_draft_id
  FOR UPDATE;

  -- if draft is auction, do nothing
  IF v_draft_order_type IS NULL OR v_draft_order_type = 'auction' THEN
    RETURN NEW;
  END IF;

  -- increment pick
  v_next_pick := COALESCE(v_next_pick, 0) + 1;

  -- count members in league
  SELECT COUNT(*) INTO v_member_count 
  FROM public.leagues_members 
  WHERE league_id = v_league_id 
    AND status != 'Deleted'
    AND draft_pick_order IS NOT NULL;
    
  IF v_member_count = 0 THEN
    -- nothing to do
    RETURN NEW;
  END IF;

  -- FIX: Use CEIL() for correct round calculation (same as TypeScript logic)
  -- Round = CEIL(pickNumber / teamCount)
  -- Example: Pick 4 with 4 teams = CEIL(4/4) = 1, Pick 5 = CEIL(5/4) = 2
  v_next_round := CEIL(v_next_pick::numeric / v_member_count::numeric)::integer;

  -- FIX: Calculate 0-based position in round (0 to member_count-1)
  -- This matches the TypeScript logic: (pickNumber - 1) % teamCount
  v_position_in_round := (v_next_pick - 1) % v_member_count;

  -- determine target draft_pick_order based on snake ordering
  IF v_draft_order_type = 'snake' THEN
    IF (v_next_round % 2) = 1 THEN
      -- odd round: normal order (position 0 = first team, order 1)
      -- positionInRound 0 -> order 1 (index 0)
      -- positionInRound 1 -> order 2 (index 1)
      v_target_order := v_position_in_round + 1;
    ELSE
      -- even round: reverse order (position 0 = last team)
      -- positionInRound 0 -> last team (order member_count, index member_count-1)
      -- positionInRound 1 -> second-to-last team (order member_count-1, index member_count-2)
      v_target_order := v_member_count - v_position_in_round;
    END IF;
  ELSE
    -- fallback to ascending for any other types
    v_target_order := v_position_in_round + 1;
  END IF;

  -- find the user with that draft_pick_order
  SELECT user_id INTO v_next_user
  FROM public.leagues_members
  WHERE league_id = v_league_id 
    AND status != 'Deleted'
    AND draft_pick_order = v_target_order
  LIMIT 1;

  -- Calculate new deadline
  v_next_deadline := now() + COALESCE(v_pick_time_limit, 90) * INTERVAL '1 second';

  -- update drafts row
  UPDATE public.drafts
  SET current_pick = v_next_pick,
      current_round = v_next_round,
      current_user_id = v_next_user,
      pick_deadline = v_next_deadline,
      updated_at = now()
  WHERE id = v_draft_id;

  RETURN NEW;
EXCEPTION
  WHEN others THEN
    -- Log error but don't fail the insert
    RAISE WARNING 'Error in trigger_advance_draft_on_pick: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Ensure the trigger exists (idempotent - won't error if it already exists)
DROP TRIGGER IF EXISTS trigger_advance_draft_on_pick ON draft_picks;

CREATE TRIGGER trigger_advance_draft_on_pick
  AFTER INSERT ON draft_picks
  FOR EACH ROW
  EXECUTE FUNCTION trigger_advance_draft_on_pick();
