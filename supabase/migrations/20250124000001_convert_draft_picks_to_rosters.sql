-- Migration: Create function to convert draft picks to roster entries
-- Date: 2025-01-24
-- Description: Converts all draft_picks from a completed draft into roster entries
--              All players start on the bench (slot_role = 'Bench', slot_number = null)

CREATE OR REPLACE FUNCTION convert_draft_picks_to_rosters(p_draft_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_draft_record RECORD;
  v_pick RECORD;
  v_inserted_count integer := 0;
  v_skipped_count integer := 0;
  v_error_count integer := 0;
BEGIN
  -- Verify draft exists and is completed
  SELECT id, league_id, status
  INTO v_draft_record
  FROM public.drafts
  WHERE id = p_draft_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'draft_not_found'
    );
  END IF;

  IF v_draft_record.status != 'completed' THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'draft_not_completed',
      'message', 'Draft must be completed before converting picks to rosters'
    );
  END IF;

  -- Loop through all draft picks for this draft
  FOR v_pick IN
    SELECT 
      id,
      league_id,
      user_id,
      player_id,
      round,
      pick_number
    FROM public.draft_picks
    WHERE draft_id = p_draft_id
    ORDER BY pick_number
  LOOP
    -- Check if roster entry already exists for this user/player/league
    IF NOT EXISTS (
      SELECT 1 FROM public.rosters
      WHERE league_id = v_pick.league_id
        AND user_id = v_pick.user_id
        AND player_id = v_pick.player_id
    ) THEN
      -- Insert new roster entry
      BEGIN
        INSERT INTO public.rosters (
          league_id,
          user_id,
          player_id,
          round,
          pick_number,
          slot_role,
          slot_number,
          locked,
          created_at,
          updated_at
        ) VALUES (
          v_pick.league_id,
          v_pick.user_id,
          v_pick.player_id,
          v_pick.round,
          v_pick.pick_number,
          'Bench',  -- All players start on the bench
          NULL,     -- Bench players have null slot_number
          false,    -- Not locked initially
          now(),
          now()
        );
        
        v_inserted_count := v_inserted_count + 1;
      EXCEPTION WHEN others THEN
        v_error_count := v_error_count + 1;
        RAISE WARNING 'Failed to insert roster entry for pick %: %', v_pick.id, SQLERRM;
      END;
    ELSE
      v_skipped_count := v_skipped_count + 1;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'inserted', v_inserted_count,
    'skipped', v_skipped_count,
    'errors', v_error_count,
    'total_picks', v_inserted_count + v_skipped_count + v_error_count
  );

EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'internal_error',
      'detail', SQLERRM
    );
END;
$$;

-- Create trigger to automatically convert picks to rosters when draft is completed
CREATE OR REPLACE FUNCTION trigger_convert_draft_picks_to_rosters()
RETURNS TRIGGER AS $$
BEGIN
  -- Only trigger when status changes to 'completed'
  IF NEW.status = 'completed'::draft_status_enum AND 
     (OLD.status IS NULL OR OLD.status != 'completed'::draft_status_enum) THEN
    -- Call the conversion function
    PERFORM convert_draft_picks_to_rosters(NEW.id);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger on drafts table
DROP TRIGGER IF EXISTS trigger_convert_draft_picks_to_rosters ON drafts;
CREATE TRIGGER trigger_convert_draft_picks_to_rosters
  AFTER UPDATE OF status ON drafts
  FOR EACH ROW
  WHEN (NEW.status = 'completed'::draft_status_enum)
  EXECUTE FUNCTION trigger_convert_draft_picks_to_rosters();
