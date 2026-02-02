-- Migration: Drop unique constraint on player_weekly (player_id, week_number)
-- Date: 2025-02-01
-- Description: Allow multiple rows per (player_id, week_number) for match-based ingestion.
--              Upsert by (player_id, week_number) will no longer work; use insert and
--              application-level idempotency (e.g. delete then insert for a week) if needed.

ALTER TABLE player_weekly
  DROP CONSTRAINT IF EXISTS player_weekly_player_id_week_number_unique;
