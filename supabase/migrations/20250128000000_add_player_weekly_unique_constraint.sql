-- Migration: Add unique constraint to player_weekly table
-- Date: 2025-01-28
-- Description: Add unique constraint on (player_id, week_number) to enable upsert operations

-- Add unique constraint to ensure one record per player per week
ALTER TABLE player_weekly
  ADD CONSTRAINT player_weekly_player_id_week_number_unique 
  UNIQUE (player_id, week_number);
