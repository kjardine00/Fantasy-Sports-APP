-- SQL Query to Compare player_weekly Data with Test Data
-- This query joins player_weekly with players to show all relevant fields
-- for easy comparison with test data files

SELECT 
  -- Player identification (to match test data)
  p.character_id,
  p.character_name,
  p.team_id,
  
  -- Week information
  pw.week_number,
  
  -- Batting stats (weekly deltas)
  pw.singles,
  pw.doubles,
  pw.triples,
  pw.homeruns,
  pw.runsbattedin,
  pw.walks,
  pw.runs,
  pw.steals,
  pw.strikeouts,
  pw.sacrificeflys,
  
  -- Pitching stats (weekly deltas)
  pw.earnedruns,
  pw.walksallowed,
  pw.hitsallowed,
  pw.strikeoutspitching,
  pw.wins,
  pw.outspitched,
  
  -- Fielding stats (weekly deltas)
  pw.bigplays,
  pw.successfulbunts,
  pw.walkshit,
  pw.gidp,
  pw.battershit,
  pw.bobbles,
  pw.walljumps,
  
  -- Calculated scores
  pw.hitter_score,
  pw.pitching_score,
  pw.fielder_points,
  pw.total_points,
  
  -- Metadata
  pw.created_at,
  pw.updated_at,
  pw.id as player_weekly_id,
  pw.player_id
  
FROM player_weekly pw
JOIN players p ON pw.player_id = p.id
ORDER BY 
  p.character_id,
  pw.week_number;

-- Alternative: Filter by specific team (e.g., Team 2 - Oogy Gooners)
-- Uncomment and adjust team_id as needed:
/*
SELECT 
  p.character_id,
  p.character_name,
  pw.week_number,
  pw.singles,
  pw.doubles,
  pw.triples,
  pw.homeruns,
  pw.runsbattedin,
  pw.walks,
  pw.runs,
  pw.steals,
  pw.strikeouts,
  pw.sacrificeflys,
  pw.earnedruns,
  pw.walksallowed,
  pw.hitsallowed,
  pw.strikeoutspitching,
  pw.wins,
  pw.outspitched,
  pw.bigplays,
  pw.successfulbunts,
  pw.walkshit,
  pw.gidp,
  pw.battershit,
  pw.bobbles,
  pw.walljumps,
  pw.hitter_score,
  pw.pitching_score,
  pw.fielder_points,
  pw.total_points
FROM player_weekly pw
JOIN players p ON pw.player_id = p.id
WHERE p.team_id = 'e8dae15e-f3f6-4160-ace6-91c1ef5074af'  -- Oogy Gooners team_id
ORDER BY p.character_id, pw.week_number;
*/
