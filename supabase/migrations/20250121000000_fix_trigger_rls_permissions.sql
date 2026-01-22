-- Migration: Fix RLS permissions for joined_members trigger
-- Date: 2025-01-21
-- Description: Makes the trigger function SECURITY DEFINER so it can update leagues table
--              even when triggered by non-owner users joining leagues

-- ============================================
-- Recreate trigger function with SECURITY DEFINER
-- ============================================
-- SECURITY DEFINER allows the function to run with the privileges of the function owner
-- (typically a superuser), bypassing RLS checks. This is necessary because the trigger
-- needs to update the leagues table even when triggered by non-owner users.
CREATE OR REPLACE FUNCTION update_league_joined_members()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = public
AS $$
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

-- Note: The triggers themselves don't need to be recreated, only the function
-- The existing triggers will automatically use the updated function definition
