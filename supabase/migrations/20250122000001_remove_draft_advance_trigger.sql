-- Remove the trigger_advance_draft_on_pick trigger
-- We're moving draft advancement logic to TypeScript for better debuggability
-- Date: 2025-01-22

-- Drop the trigger first (the actual trigger name in the database)
DROP TRIGGER IF EXISTS draft_picks_after_insert_advance_draft ON draft_picks;
DROP TRIGGER IF EXISTS trigger_advance_draft_on_pick ON draft_picks;

-- Drop the function (must be after dropping triggers that depend on it)
DROP FUNCTION IF EXISTS trigger_advance_draft_on_pick() CASCADE;
