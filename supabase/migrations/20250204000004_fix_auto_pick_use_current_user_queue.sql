-- Migration: Fix auto_pick to use current picker's draft_queues
-- Date: 2025-02-04
-- Description: The draft_queues query was filtering only by draft_id and rank = 1,
--              so it could return any team's queue. Queue entries are per-user (user_id).
--              We now filter by current_user_id so timeout picks from the current picker's
--              queue first. We also exclude queue entries whose player is already drafted.

CREATE OR REPLACE FUNCTION public.auto_pick(
  p_draft_id uuid,
  p_caller uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_draft_record RECORD;
  v_queue_row RECORD;
  v_random_player RECORD;
  v_pick_id uuid := gen_random_uuid();
  v_now timestamptz := now();
  v_result jsonb;
  
  -- Variables for advancing pick
  v_team_count integer;
  v_next_pick_number integer;
  v_total_picks integer;
  v_next_round integer;
  v_next_user_id uuid;
  v_next_deadline timestamptz;
  v_position_in_round integer;
  v_order_index integer;
BEGIN
  -- Lock the draft to serialize picks for this draft and pull current round/pick
  SELECT id,
         current_user_id,
         league_id,
         status,
         current_round,
         current_pick,
         total_rounds,
         draft_order_type,
         pick_time_limit_seconds
  INTO v_draft_record
  FROM public.drafts
  WHERE id = p_draft_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'draft_not_found');
  END IF;

  -- Check if draft is already completed using the new status column
  IF v_draft_record.status = 'completed' THEN
    RETURN jsonb_build_object('success', false, 'error', 'draft_already_completed');
  END IF;

  -- Verify caller matches current_user_id
  IF p_caller IS NULL OR p_caller <> v_draft_record.current_user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'caller_mismatch');
  END IF;

  -- CRITICAL: Check if a pick already exists for this current_pick to prevent duplicate picks
  -- This is a safety check in case the function is called multiple times before the draft advances
  IF EXISTS (
    SELECT 1 FROM public.draft_picks
    WHERE draft_id = p_draft_id
      AND pick_number = v_draft_record.current_pick
  ) THEN
    -- A pick already exists for this pick number - return success but don't make another pick
    -- This is a safety check in case the function is called multiple times in quick succession
    RAISE NOTICE 'auto_pick: Pick already exists for draft %, pick_number %', p_draft_id, v_draft_record.current_pick;
    RETURN jsonb_build_object(
      'success', true,
      'error', 'pick_already_exists',
      'message', 'A pick for this pick number already exists',
      'current_pick', v_draft_record.current_pick,
      'current_round', v_draft_record.current_round
    );
  END IF;

  RAISE NOTICE 'auto_pick: Starting pick for draft %, pick_number %, round %, user %', 
    p_draft_id, v_draft_record.current_pick, v_draft_record.current_round, p_caller;

  -- Try to get the current picker's top queue entry (rank = 1), only for players not yet drafted
  SELECT dq.id, dq.player_id, dq.rank
  INTO v_queue_row
  FROM public.draft_queues dq
  WHERE dq.draft_id = p_draft_id
    AND dq.user_id = v_draft_record.current_user_id
    AND dq.rank = 1
    AND NOT EXISTS (
      SELECT 1 FROM public.draft_picks dp
      WHERE dp.draft_id = p_draft_id AND dp.player_id = dq.player_id
    )
  ORDER BY dq.created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED;

  -- If no ranked queue entry for this user (or none available), pick a random available player
  IF NOT FOUND THEN
    SELECT p.id AS player_id
    INTO v_random_player
    FROM public.players p
    WHERE NOT EXISTS (
      SELECT 1 FROM public.draft_picks dp
      WHERE dp.draft_id = p_draft_id
      AND dp.player_id = p.id
    )
    ORDER BY random()
    LIMIT 1;
  END IF;

  -- If we found a queue row, consume it and insert a pick (include round, pick_number, and created_at)
  IF v_queue_row.id IS NOT NULL THEN
    DELETE FROM public.draft_queues
    WHERE id = v_queue_row.id;

    INSERT INTO public.draft_picks (
      id,
      draft_id,
      league_id,
      user_id,
      player_id,
      round,
      pick_number,
      created_at
    ) VALUES (
      v_pick_id,
      p_draft_id,
      v_draft_record.league_id,
      p_caller,
      v_queue_row.player_id,
      v_draft_record.current_round,
      v_draft_record.current_pick,
      now()
    );

    v_result := jsonb_build_object(
      'success', true,
      'pick', jsonb_build_object(
         'id', v_pick_id,
         'draft_id', p_draft_id,
         'league_id', v_draft_record.league_id,
         'user_id', p_caller,
         'player_id', v_queue_row.player_id,
         'round', v_draft_record.current_round,
         'pick_number', v_draft_record.current_pick
      )
    );
    -- Note: next_deadline will be added at the end before returning
  ELSIF v_random_player.player_id IS NOT NULL THEN
    -- If we found a random player, insert the pick for that player (include round, pick_number, and created_at)
    INSERT INTO public.draft_picks (
      id,
      draft_id,
      league_id,
      user_id,
      player_id,
      round,
      pick_number,
      created_at
    ) VALUES (
      v_pick_id,
      p_draft_id,
      v_draft_record.league_id,
      p_caller,
      v_random_player.player_id,
      v_draft_record.current_round,
      v_draft_record.current_pick,
      now()
    );

    v_result := jsonb_build_object(
      'success', true,
      'pick', jsonb_build_object(
         'id', v_pick_id,
         'draft_id', p_draft_id,
         'league_id', v_draft_record.league_id,
         'user_id', p_caller,
         'player_id', v_random_player.player_id,
         'round', v_draft_record.current_round,
         'pick_number', v_draft_record.current_pick
      ),
      'fallback', 'random_player'
    );
    -- Note: next_deadline will be added at the end before returning
  ELSE
    -- No queue entry and no available players
    RETURN jsonb_build_object('success', false, 'error', 'no_available_players');
  END IF;

  -- ============================================
  -- ADVANCE TO NEXT PICK (NEW LOGIC)
  -- ============================================
  
  -- Get team count (number of members with draft_pick_order)
  SELECT COUNT(*)
  INTO v_team_count
  FROM public.leagues_members lm
  WHERE lm.league_id = v_draft_record.league_id
    AND lm.status != 'Deleted'
    AND lm.draft_pick_order IS NOT NULL;

  -- Check if we have members
  IF v_team_count IS NULL OR v_team_count = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'no_members_found');
  END IF;
  
  -- Calculate total picks and check if the pick we just made was the last pick
  -- The pick was inserted with pick_number = v_draft_record.current_pick
  -- So if current_pick >= total_picks, the draft is complete
  v_total_picks := (v_draft_record.total_rounds) * v_team_count;

  -- Check if draft is complete (the pick we just made was the last pick)
  IF v_draft_record.current_pick >= v_total_picks THEN
    -- End the draft by setting status to 'completed' and ended_at timestamp
    UPDATE public.drafts
    SET status = 'completed'::draft_status_enum,
        ended_at = v_now
    WHERE id = p_draft_id;
    
    RETURN jsonb_build_object(
      'success', true,
      'pick', v_result->'pick',
      'draft_completed', true,
      'fallback', v_result->'fallback'
    );
  END IF;

  -- Calculate next pick number for advancement
  v_next_pick_number := (v_draft_record.current_pick) + 1;
  
  -- Calculate next round using CEIL (same as TypeScript)
  v_next_round := CEIL(v_next_pick_number::numeric / v_team_count::numeric)::integer;
  
  -- Calculate next user ID using corrected snake draft logic
  -- Calculate 0-based position in round (0 to teamCount-1)
  v_position_in_round := (v_next_pick_number - 1) % v_team_count;
  
  -- Determine order index based on draft type (matching TypeScript logic exactly)
  -- For snake drafts: even rounds reverse, odd rounds normal
  IF v_draft_record.draft_order_type = 'snake' AND v_next_round % 2 = 0 THEN
    -- Even rounds: reverse order (last team first, first team last)
    -- positionInRound 0 -> last team (index teamCount-1)
    -- positionInRound 1 -> second-to-last team (index teamCount-2)
    -- etc.
    v_order_index := v_team_count - 1 - v_position_in_round;
  ELSE
    -- Odd rounds: normal order (first team first, last team last)
    -- positionInRound 0 -> first team (index 0)
    -- positionInRound 1 -> second team (index 1)
    -- etc.
    v_order_index := v_position_in_round;
  END IF;

  -- Get the user_id at the calculated index
  -- Note: v_members is an array of records, we need to access the user_id field
  -- Since we stored (user_id, draft_pick_order) tuples, we need to extract user_id
  -- We'll use a different approach: query directly with ORDER BY and LIMIT/OFFSET
  SELECT lm.user_id
  INTO v_next_user_id
  FROM public.leagues_members lm
  WHERE lm.league_id = v_draft_record.league_id
    AND lm.status != 'Deleted'
    AND lm.draft_pick_order IS NOT NULL
  ORDER BY lm.draft_pick_order ASC
  LIMIT 1
  OFFSET v_order_index;

  IF v_next_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'could_not_determine_next_user');
  END IF;

  -- Calculate new deadline
  v_next_deadline := v_now + COALESCE(v_draft_record.pick_time_limit_seconds, 90) * INTERVAL '1 second';

  -- Update draft with next pick info
  -- Ensure status is 'in_progress' if it's not already set
  UPDATE public.drafts
  SET current_pick = v_next_pick_number,
      current_round = v_next_round,
      current_user_id = v_next_user_id,
      pick_deadline = v_next_deadline,
      status = CASE 
        WHEN status = 'not_started' THEN 'in_progress'::draft_status_enum
        ELSE status
      END,
      started_at = CASE 
        WHEN started_at IS NULL THEN v_now
        ELSE started_at
      END
  WHERE id = p_draft_id;

  RAISE NOTICE 'auto_pick: Completed pick %, advancing to pick %, round %, next_user %', 
    v_draft_record.current_pick, v_next_pick_number, v_next_round, v_next_user_id;

  -- Return success with pick info AND new deadline for immediate client update
  -- Add next_deadline to the existing result object
  RETURN v_result || jsonb_build_object(
    'next_deadline', to_char(v_next_deadline, 'YYYY-MM-DD"T"HH24:MI:SS.USZ')
  );

EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object('success', false, 'error', 'internal_error', 'detail', SQLERRM);
END;
$$;
