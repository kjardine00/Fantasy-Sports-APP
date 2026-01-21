-- Migration: Refactor draft status and add draft_status to leagues
-- Date: 2025-01-19
-- Description: 
--   1. Creates draft_status enum and replaces is_active/is_completed in drafts table
--   2. Adds draft_status column to leagues table with trigger to keep in sync

-- ============================================
-- STEP 1: Create draft_status enum type
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'draft_status_enum') THEN
        CREATE TYPE draft_status_enum AS ENUM ('not_started', 'in_progress', 'completed');
    END IF;
END $$;

-- ============================================
-- STEP 2: Add status column to drafts table
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'drafts' 
        AND column_name = 'status'
    ) THEN
        ALTER TABLE drafts ADD COLUMN status draft_status_enum;
    END IF;
END $$;

-- ============================================
-- STEP 3: Backfill status from is_active and is_completed
-- ============================================
-- Logic:
--   - not_started: started_at IS NULL
--   - in_progress: started_at IS NOT NULL AND ended_at IS NULL
--   - completed: ended_at IS NOT NULL OR is_completed = true
UPDATE drafts
SET status = CASE
    WHEN started_at IS NULL THEN 'not_started'::draft_status_enum
    WHEN ended_at IS NOT NULL OR is_completed = true THEN 'completed'::draft_status_enum
    WHEN started_at IS NOT NULL AND ended_at IS NULL THEN 'in_progress'::draft_status_enum
    ELSE 'not_started'::draft_status_enum
END
WHERE status IS NULL;

-- ============================================
-- STEP 4: Set status as NOT NULL and add default
-- ============================================
ALTER TABLE drafts 
    ALTER COLUMN status SET DEFAULT 'not_started'::draft_status_enum,
    ALTER COLUMN status SET NOT NULL;

-- ============================================
-- STEP 5: Add draft_status column to leagues table
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leagues' 
        AND column_name = 'draft_status'
    ) THEN
        ALTER TABLE leagues ADD COLUMN draft_status draft_status_enum DEFAULT 'not_started'::draft_status_enum;
    END IF;
END $$;

-- ============================================
-- STEP 6: Backfill draft_status in leagues from drafts table
-- ============================================
UPDATE leagues
SET draft_status = COALESCE(
    (SELECT status FROM drafts WHERE drafts.league_id = leagues.id ORDER BY created_at DESC LIMIT 1),
    'not_started'::draft_status_enum
);

-- ============================================
-- STEP 7: Create trigger function to update leagues.draft_status when drafts.status changes
-- ============================================
CREATE OR REPLACE FUNCTION update_league_draft_status()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        -- If there are other drafts for this league, use the most recent one's status
        -- Otherwise, set to not_started
        UPDATE leagues
        SET draft_status = COALESCE(
            (SELECT status FROM drafts 
             WHERE drafts.league_id = OLD.league_id 
             ORDER BY created_at DESC LIMIT 1),
            'not_started'::draft_status_enum
        )
        WHERE id = OLD.league_id;
        RETURN OLD;
    ELSE
        -- For INSERT and UPDATE
        UPDATE leagues
        SET draft_status = NEW.status
        WHERE id = NEW.league_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 8: Create triggers on drafts table
-- ============================================
DROP TRIGGER IF EXISTS trigger_update_league_draft_status_on_insert ON drafts;
DROP TRIGGER IF EXISTS trigger_update_league_draft_status_on_update ON drafts;
DROP TRIGGER IF EXISTS trigger_update_league_draft_status_on_delete ON drafts;

-- Trigger for INSERT
CREATE TRIGGER trigger_update_league_draft_status_on_insert
    AFTER INSERT ON drafts
    FOR EACH ROW
    EXECUTE FUNCTION update_league_draft_status();

-- Trigger for UPDATE (only fires when status changes)
CREATE TRIGGER trigger_update_league_draft_status_on_update
    AFTER UPDATE ON drafts
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION update_league_draft_status();

-- Trigger for DELETE
CREATE TRIGGER trigger_update_league_draft_status_on_delete
    AFTER DELETE ON drafts
    FOR EACH ROW
    EXECUTE FUNCTION update_league_draft_status();

-- ============================================
-- STEP 9: Create indexes for better query performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_drafts_status ON drafts(status);
CREATE INDEX IF NOT EXISTS idx_drafts_league_id_status ON drafts(league_id, status);
CREATE INDEX IF NOT EXISTS idx_leagues_draft_status ON leagues(draft_status);

-- ============================================
-- STEP 10: Add constraint to ensure status consistency
-- ============================================
-- Add check constraint to ensure status matches the timestamps
ALTER TABLE drafts
    DROP CONSTRAINT IF EXISTS check_draft_status_consistency;

ALTER TABLE drafts
    ADD CONSTRAINT check_draft_status_consistency CHECK (
        (status = 'not_started' AND started_at IS NULL) OR
        (status = 'in_progress' AND started_at IS NOT NULL AND ended_at IS NULL) OR
        (status = 'completed' AND ended_at IS NOT NULL)
    );

-- ============================================
-- NOTE: After this migration, you can update application code to use the status column
-- and then drop is_active and is_completed columns in a future migration
-- ============================================
