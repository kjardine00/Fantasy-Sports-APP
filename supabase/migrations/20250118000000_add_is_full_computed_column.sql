-- Migration: Add is_full computed column to leagues table
-- Date: 2025-01-18
-- Description: Creates a computed column that determines if a league is full
-- Note: Uses joined_members and number_of_teams columns

-- ============================================
-- STEP 1: Ensure number_of_teams column exists
-- ============================================
-- If number_of_teams doesn't exist, create it and backfill from settings JSONB
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leagues' 
        AND column_name = 'number_of_teams'
    ) THEN
        -- Add the column
        ALTER TABLE leagues ADD COLUMN number_of_teams INTEGER;
        
        -- Backfill from settings JSONB
        UPDATE leagues 
        SET number_of_teams = COALESCE((settings->>'numberOfTeams')::integer, 10)
        WHERE number_of_teams IS NULL;
        
        -- Set default for future rows
        ALTER TABLE leagues ALTER COLUMN number_of_teams SET DEFAULT 10;
    END IF;
END $$;

-- ============================================
-- STEP 2: Add is_full computed column
-- ============================================
-- Uses joined_members and number_of_teams columns
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leagues' 
        AND column_name = 'is_full'
    ) THEN
        ALTER TABLE leagues 
        ADD COLUMN is_full BOOLEAN 
        GENERATED ALWAYS AS (
            COALESCE(joined_members, 0) >= COALESCE(number_of_teams, 0)
        ) STORED;
    END IF;
END $$;

-- ============================================
-- STEP 2: Create index for better query performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_leagues_is_full ON leagues(is_full) WHERE is_full = false;
