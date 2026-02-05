-- Migration: Sync matchup scores when roster_snapshots.player_points changes
-- Date: 2025-02-04
-- Description: When player_points is inserted, updated, or deleted on roster_snapshots,
--              find the matchup for that league_id and week_number (where user_id
--              is user1_id or user2_id) and recalculate both user1_score and user2_score
--              by aggregating SUM(player_points) from roster_snapshots for each user.
--              This avoids delta/OLD/NEW ordering issues and uses roster_snapshots
--              as the single source of truth.

-- ============================================
-- STEP 1: Create trigger function
-- ============================================

CREATE OR REPLACE FUNCTION sync_matchup_scores_on_roster_snapshot_points()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_league_id uuid;
  v_week_number integer;
  v_user_id uuid;
BEGIN
  -- Which matchup row(s) to refresh: the one that contains this user for this league/week
  IF TG_OP = 'DELETE' THEN
    v_league_id := OLD.league_id;
    v_week_number := OLD.week_number;
    v_user_id := OLD.user_id;
  ELSE
    v_league_id := NEW.league_id;
    v_week_number := NEW.week_number;
    v_user_id := NEW.user_id;
  END IF;

  -- Recalculate both scores for the affected matchup by summing roster_snapshots.player_points
  -- for user1_id and user2_id. This uses roster_snapshots as source of truth.
  UPDATE matchups m
  SET
    user1_score = (
      SELECT COALESCE(SUM(rs.player_points), 0)
      FROM roster_snapshots rs
      WHERE rs.league_id = m.league_id
        AND rs.week_number = m.week_number
        AND rs.user_id = m.user1_id
    ),
    user2_score = CASE
      WHEN m.user2_id IS NOT NULL THEN (
        SELECT COALESCE(SUM(rs.player_points), 0)
        FROM roster_snapshots rs
        WHERE rs.league_id = m.league_id
          AND rs.week_number = m.week_number
          AND rs.user_id = m.user2_id
      )
      ELSE m.user2_score
    END,
    updated_at = now()
  WHERE m.league_id = v_league_id
    AND m.week_number = v_week_number
    AND (m.user1_id = v_user_id OR m.user2_id = v_user_id);

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$;

-- ============================================
-- STEP 2: Create trigger on roster_snapshots
-- ============================================

DROP TRIGGER IF EXISTS trigger_sync_matchup_scores_on_roster_snapshot_points ON roster_snapshots;

CREATE TRIGGER trigger_sync_matchup_scores_on_roster_snapshot_points
  AFTER INSERT OR UPDATE OF player_points OR DELETE ON roster_snapshots
  FOR EACH ROW
  EXECUTE FUNCTION sync_matchup_scores_on_roster_snapshot_points();
