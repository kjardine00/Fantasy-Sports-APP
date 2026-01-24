-- Migration: Update player_weekly table schema
-- Date: 2025-01-27
-- Description: 
--   1. Remove stats JSON column
--   2. Add individual stat columns for weekly delta values
--   3. Add score columns (hitter_score, pitching_score, fielder_points, total_points)
--   
-- NOTE: Keeping player_id as UUID for now to match players.id (UUID)
--       When we migrate players.id to INTEGER (characterId), we'll update this in a separate migration

-- ============================================
-- STEP 1: Remove stats JSON column
-- ============================================

ALTER TABLE player_weekly
  DROP COLUMN IF EXISTS stats;

-- ============================================
-- STEP 2: Add stat columns (weekly delta values, all nullable)
-- ============================================

-- Batting stats (weekly deltas)
ALTER TABLE player_weekly
  ADD COLUMN IF NOT EXISTS singles INTEGER,
  ADD COLUMN IF NOT EXISTS doubles INTEGER,
  ADD COLUMN IF NOT EXISTS triples INTEGER,
  ADD COLUMN IF NOT EXISTS homeRuns INTEGER,
  ADD COLUMN IF NOT EXISTS runsBattedIn INTEGER,
  ADD COLUMN IF NOT EXISTS walks INTEGER,
  ADD COLUMN IF NOT EXISTS runs INTEGER,
  ADD COLUMN IF NOT EXISTS steals INTEGER,
  ADD COLUMN IF NOT EXISTS strikeOuts INTEGER,
  ADD COLUMN IF NOT EXISTS sacrificeFlys INTEGER;

-- Pitching stats (weekly deltas)
ALTER TABLE player_weekly
  ADD COLUMN IF NOT EXISTS earnedRuns INTEGER,
  ADD COLUMN IF NOT EXISTS walksAllowed INTEGER,
  ADD COLUMN IF NOT EXISTS hitsAllowed INTEGER,
  ADD COLUMN IF NOT EXISTS strikeoutsPitching INTEGER,
  ADD COLUMN IF NOT EXISTS wins INTEGER,
  ADD COLUMN IF NOT EXISTS outsPitched NUMERIC(4, 1);

-- Fielding stats (weekly deltas)
ALTER TABLE player_weekly
  ADD COLUMN IF NOT EXISTS bigPlays INTEGER;

-- Missing stats (nullable, pending backend confirmation)
ALTER TABLE player_weekly
  ADD COLUMN IF NOT EXISTS successfulBunts INTEGER,
  ADD COLUMN IF NOT EXISTS walksHit INTEGER,
  ADD COLUMN IF NOT EXISTS gidp INTEGER,
  ADD COLUMN IF NOT EXISTS battersHit INTEGER,
  ADD COLUMN IF NOT EXISTS bobbles INTEGER,
  ADD COLUMN IF NOT EXISTS wallJumps INTEGER;

-- ============================================
-- STEP 3: Add score columns (calculated, not nullable with default 0)
-- ============================================

ALTER TABLE player_weekly
  ADD COLUMN IF NOT EXISTS hitter_score NUMERIC(10, 2) DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS pitching_score NUMERIC(10, 2) DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS fielder_points NUMERIC(10, 2) DEFAULT 0 NOT NULL,
  ADD COLUMN IF NOT EXISTS total_points NUMERIC(10, 2) DEFAULT 0 NOT NULL;

