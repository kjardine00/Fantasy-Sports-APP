-- Migration: Add triggers to maintain joined_members column in leagues table
-- Date: 2025-01-17
-- Description: Creates triggers to auto-update joined_members when members change
-- Note: Assumes joined_members column already exists in leagues table

-- ============================================
-- STEP 1: Ensure column exists (idempotent - won't error if already exists)
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leagues' 
        AND column_name = 'joined_members'
    ) THEN
        ALTER TABLE leagues ADD COLUMN joined_members INTEGER DEFAULT 0;
    END IF;
END $$;

-- ============================================
-- STEP 2: Create or replace trigger function to update joined_members
-- ============================================
CREATE OR REPLACE FUNCTION update_league_joined_members()
RETURNS TRIGGER AS $$
BEGIN
    -- Handle INSERT: increment count if status is 'Joined'
    IF TG_OP = 'INSERT' THEN
        IF NEW.status = 'Joined' THEN
            UPDATE leagues
            SET joined_members = joined_members + 1
            WHERE id = NEW.league_id;
        END IF;
        RETURN NEW;
    END IF;
    
    -- Handle UPDATE: adjust count if status changed
    IF TG_OP = 'UPDATE' THEN
        -- If status changed from 'Joined' to something else, decrement
        IF OLD.status = 'Joined' AND NEW.status != 'Joined' THEN
            UPDATE leagues
            SET joined_members = GREATEST(0, joined_members - 1)
            WHERE id = NEW.league_id;
        -- If status changed from non-'Joined' to 'Joined', increment
        ELSIF OLD.status != 'Joined' AND NEW.status = 'Joined' THEN
            UPDATE leagues
            SET joined_members = joined_members + 1
            WHERE id = NEW.league_id;
        END IF;
        RETURN NEW;
    END IF;
    
    -- Handle DELETE: decrement count if status was 'Joined'
    IF TG_OP = 'DELETE' THEN
        IF OLD.status = 'Joined' THEN
            UPDATE leagues
            SET joined_members = GREATEST(0, joined_members - 1)
            WHERE id = OLD.league_id;
        END IF;
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 3: Drop existing triggers if they exist (idempotent)
-- ============================================
DROP TRIGGER IF EXISTS trigger_update_joined_members_on_insert ON leagues_members;
DROP TRIGGER IF EXISTS trigger_update_joined_members_on_update ON leagues_members;
DROP TRIGGER IF EXISTS trigger_update_joined_members_on_delete ON leagues_members;

-- ============================================
-- STEP 4: Create triggers
-- ============================================
-- Trigger for INSERT
CREATE TRIGGER trigger_update_joined_members_on_insert
    AFTER INSERT ON leagues_members
    FOR EACH ROW
    EXECUTE FUNCTION update_league_joined_members();

-- Trigger for UPDATE (only fires when status changes)
CREATE TRIGGER trigger_update_joined_members_on_update
    AFTER UPDATE ON leagues_members
    FOR EACH ROW
    WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION update_league_joined_members();

-- Trigger for DELETE
CREATE TRIGGER trigger_update_joined_members_on_delete
    AFTER DELETE ON leagues_members
    FOR EACH ROW
    EXECUTE FUNCTION update_league_joined_members();
