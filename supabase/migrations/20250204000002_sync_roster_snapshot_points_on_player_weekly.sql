-- Migration: Sync roster_snapshot player_points when player_weekly scores change
-- Date: 2025-02-04
-- Description: When scores are added or updated in player_weekly, update all
--              roster_snapshots for that player_id and week_number:
--              - slot_role 'Active' -> player_points = hitter_score + fielder_points
--              - slot_role 'Bench'   -> player_points = 0
--              - slot_role 'Pitcher' -> player_points = pitching_score + fielder_points

-- ============================================
-- STEP 1: Create trigger function
-- ============================================

CREATE OR REPLACE FUNCTION sync_roster_snapshot_points_on_player_weekly()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE roster_snapshots rs
  SET player_points = CASE
    WHEN rs.slot_role = 'Active' THEN NEW.hitter_score + NEW.fielder_points
    WHEN rs.slot_role = 'Bench' THEN 0
    WHEN rs.slot_role = 'Pitcher' THEN NEW.pitching_score + NEW.fielder_points
    ELSE 0
  END
  WHERE rs.player_id = NEW.player_id
    AND rs.week_number = NEW.week_number;

  RETURN NEW;
END;
$$;

-- ============================================
-- STEP 2: Create trigger on player_weekly
-- ============================================

DROP TRIGGER IF EXISTS trigger_sync_roster_snapshot_points_on_player_weekly ON player_weekly;

CREATE TRIGGER trigger_sync_roster_snapshot_points_on_player_weekly
  AFTER INSERT OR UPDATE ON player_weekly
  FOR EACH ROW
  EXECUTE FUNCTION sync_roster_snapshot_points_on_player_weekly();
