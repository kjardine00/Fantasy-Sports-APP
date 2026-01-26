-- Migration: Add automatic score calculation trigger for player_weekly
-- Date: 2025-01-28
-- Description: Creates a function and trigger to automatically calculate
--              hitter_score, pitching_score, fielder_points, and total_points
--              based on stat values in the player_weekly table

-- ============================================
-- STEP 1: Create function to calculate scores
-- ============================================

CREATE OR REPLACE FUNCTION calculate_player_weekly_scores()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate Hitter Score
  -- Singles: 1, Doubles: 2, Triples: 3, Homeruns: 4
  -- Successful Bunts: 0.5, Sac Flys: 0.5
  -- Strikeouts (batting): -2, Walks: 1, Walks Hit: 1
  -- RBI: 1, Runs: 1, GIDP: -2, Steals: 2
  NEW.hitter_score := COALESCE(NEW.singles, 0) * 1.0
                    + COALESCE(NEW.doubles, 0) * 2.0
                    + COALESCE(NEW.triples, 0) * 3.0
                    + COALESCE(NEW.homeruns, 0) * 4.0
                    + COALESCE(NEW.successfulbunts, 0) * 0.5
                    + COALESCE(NEW.sacrificeflys, 0) * 0.5
                    + COALESCE(NEW.strikeouts, 0) * -2.0
                    + COALESCE(NEW.walks, 0) * 1.0
                    + COALESCE(NEW.walkshit, 0) * 1.0
                    + COALESCE(NEW.runsbattedin, 0) * 1.0
                    + COALESCE(NEW.runs, 0) * 1.0
                    + COALESCE(NEW.gidp, 0) * -2.0
                    + COALESCE(NEW.steals, 0) * 2.0;

  -- Calculate Pitching Score
  -- Earned Runs: -1, Batters Walked: -0.3, Batters Hit: -0.3, Hits Allowed: -0.3
  -- Outs Pitched: 0.3, Strikeouts Pitched: 2, Wins: 3
  NEW.pitching_score := COALESCE(NEW.earnedruns, 0) * -1.0
                      + COALESCE(NEW.walksallowed, 0) * -0.3
                      + COALESCE(NEW.battershit, 0) * -0.3
                      + COALESCE(NEW.hitsallowed, 0) * -0.3
                      + COALESCE(NEW.outspitched, 0) * 0.3
                      + COALESCE(NEW.strikeoutspitching, 0) * 2.0
                      + COALESCE(NEW.wins, 0) * 3.0;

  -- Calculate Fielder Points
  -- Big Plays: 2, Bobbles: 3, Wall Jumps: 5
  NEW.fielder_points := COALESCE(NEW.bigplays, 0) * 2.0
                      + COALESCE(NEW.bobbles, 0) * 3.0
                      + COALESCE(NEW.walljumps, 0) * 5.0;

  -- Calculate Total Points
  NEW.total_points := NEW.hitter_score + NEW.pitching_score + NEW.fielder_points;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 2: Create trigger to call function on INSERT/UPDATE
-- ============================================

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_calculate_player_weekly_scores ON player_weekly;

-- Create trigger that fires BEFORE INSERT or UPDATE
CREATE TRIGGER trigger_calculate_player_weekly_scores
  BEFORE INSERT OR UPDATE ON player_weekly
  FOR EACH ROW
  EXECUTE FUNCTION calculate_player_weekly_scores();
