-- Migration: Fix triggers that reference removed stats column
-- Date: 2025-01-28
-- Description: Drop and recreate the updated_at trigger on player_weekly without referencing stats

-- Drop any existing triggers on player_weekly
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT trigger_name
        FROM information_schema.triggers
        WHERE event_object_table = 'player_weekly'
    ) LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON player_weekly', r.trigger_name);
    END LOOP;
END $$;

-- Create or replace function to update updated_at (generic, doesn't reference stats)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate trigger for player_weekly to update updated_at on UPDATE
CREATE TRIGGER trigger_update_player_weekly_updated_at
    BEFORE UPDATE ON player_weekly
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
