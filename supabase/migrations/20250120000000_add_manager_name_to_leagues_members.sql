-- Add manager_name column to leagues_members and set up triggers
-- Run this in Supabase SQL Editor

-- Step 1: Add manager_name column
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leagues_members' 
        AND column_name = 'manager_name'
    ) THEN
        ALTER TABLE leagues_members ADD COLUMN manager_name TEXT;
    END IF;
END $$;

-- Step 2: Backfill manager_name from profiles
UPDATE leagues_members lm
SET manager_name = COALESCE(p.name, 'Unknown User')
FROM profiles p
WHERE lm.user_id = p.auth_id
  AND lm.manager_name IS NULL;

-- Step 3: Create function to update manager_name when profile changes
CREATE OR REPLACE FUNCTION update_leagues_members_manager_name()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE leagues_members
    SET manager_name = COALESCE(NEW.name, 'Unknown User')
    WHERE user_id = NEW.auth_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 4: Create trigger on profiles table
DROP TRIGGER IF EXISTS trigger_update_manager_name_on_profile_update ON profiles;

CREATE TRIGGER trigger_update_manager_name_on_profile_update
    AFTER UPDATE OF name ON profiles
    FOR EACH ROW
    WHEN (OLD.name IS DISTINCT FROM NEW.name)
    EXECUTE FUNCTION update_leagues_members_manager_name();

-- Step 5: Create function to set manager_name on insert
CREATE OR REPLACE FUNCTION set_manager_name_on_member_insert()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE leagues_members
    SET manager_name = COALESCE(
        (SELECT name FROM profiles WHERE auth_id = NEW.user_id),
        'Unknown User'
    )
    WHERE id = NEW.id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 6: Create trigger on leagues_members for inserts
DROP TRIGGER IF EXISTS trigger_set_manager_name_on_insert ON leagues_members;

CREATE TRIGGER trigger_set_manager_name_on_insert
    AFTER INSERT ON leagues_members
    FOR EACH ROW
    EXECUTE FUNCTION set_manager_name_on_member_insert();

-- Step 7: Create index
CREATE INDEX IF NOT EXISTS idx_leagues_members_manager_name ON leagues_members(manager_name);
