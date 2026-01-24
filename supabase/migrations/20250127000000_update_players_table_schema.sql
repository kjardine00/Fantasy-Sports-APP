-- Migration: Update players table schema
-- Date: 2025-01-27
-- Description: 
--   1. Add characterId column (nullable INTEGER, unique) - will become primary key later
--   2. Add all stat columns for cumulative stats
--   
-- NOTE: Keeping id as UUID for now to preserve existing placeholder/test data
--       Once characterIds are available, we'll migrate to use characterId as primary key
--       in a separate migration

-- ============================================
-- STEP 1: Add characterId column (nullable for now)
-- ============================================

-- Add characterId column (nullable, unique) - will be populated when API data is available
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS characterId INTEGER UNIQUE;

-- Create index on characterId for faster lookups
CREATE INDEX IF NOT EXISTS idx_players_characterId ON players(characterId) WHERE characterId IS NOT NULL;

-- ============================================
-- STEP 2: Add new stat columns to players table
-- ============================================

-- Batting stats (cumulative)
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS singles INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS doubles INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS triples INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS homeRuns INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS runsBattedIn INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS walks INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS runs INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS steals INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS strikeOuts INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sacrificeFlys INTEGER DEFAULT 0;

-- Pitching stats (cumulative)
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS earnedRuns INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS walksAllowed INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS hitsAllowed INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS strikeoutsPitching INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wins INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS inningsPitched NUMERIC(4, 1) DEFAULT 0;

-- Fielding stats (cumulative)
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS bigPlays INTEGER DEFAULT 0;

-- Missing stats (nullable for now, pending backend confirmation)
ALTER TABLE players
  ADD COLUMN IF NOT EXISTS successfulBunts INTEGER,
  ADD COLUMN IF NOT EXISTS walksHit INTEGER,
  ADD COLUMN IF NOT EXISTS gidp INTEGER,
  ADD COLUMN IF NOT EXISTS battersHit INTEGER,
  ADD COLUMN IF NOT EXISTS bobbles INTEGER,
  ADD COLUMN IF NOT EXISTS wallJumps INTEGER;

-- ============================================
-- STEP 3: Future migration note
-- ============================================
-- Once characterIds are populated from API:
--   1. Create a migration to change primary key from UUID to INTEGER (characterId)
--   2. Update all foreign key columns in other tables (player_weekly, rosters, etc.)
--   3. Recreate foreign key constraints
--   4. Optionally drop the old UUID id column or keep it as a legacy reference
--
-- This will be done in a separate migration when ready to switch over
