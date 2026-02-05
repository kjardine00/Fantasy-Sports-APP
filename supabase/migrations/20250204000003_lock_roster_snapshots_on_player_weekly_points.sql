-- Migration: Lock roster_snapshots and rosters when player_weekly total_points > 0
-- Date: 2025-02-04
-- Description: When a player_weekly row has total_points > 0 (insert or update):
--              - roster_snapshots: set locked = true, locked_at = now() for same player_id and week_number.
--              - rosters: set locked = true, locked_for_week = week_number, locked_at = now() for same player_id.

-- ============================================
-- STEP 1: Create trigger function
-- ============================================

CREATE OR REPLACE FUNCTION lock_roster_snapshots_on_player_weekly_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.total_points > 0 THEN
    -- Lock roster_snapshots for this player and week
    UPDATE roster_snapshots rs
    SET
      locked = true,
      locked_at = now()
    WHERE rs.player_id = NEW.player_id
      AND rs.week_number = NEW.week_number;

    -- Lock rosters for this player (all leagues/users that own the player)
    UPDATE rosters r
    SET
      locked = true,
      locked_for_week = NEW.week_number,
      locked_at = now()
    WHERE r.player_id = NEW.player_id;
  END IF;

  RETURN NEW;
END;
$$;

-- ============================================
-- STEP 2: Create trigger on player_weekly
-- ============================================

DROP TRIGGER IF EXISTS trigger_lock_roster_snapshots_on_player_weekly_points ON player_weekly;

CREATE TRIGGER trigger_lock_roster_snapshots_on_player_weekly_points
  AFTER INSERT OR UPDATE OF total_points ON player_weekly
  FOR EACH ROW
  EXECUTE FUNCTION lock_roster_snapshots_on_player_weekly_points();
