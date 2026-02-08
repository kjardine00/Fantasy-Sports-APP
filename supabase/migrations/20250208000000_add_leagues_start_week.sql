-- Migration: Add start_week to leagues (skipping weeks)
-- Date: 2025-02-08
-- Description: First calendar week for matchups/scoring for this league.
--              NULL = legacy (treat as week 1). No backfill.

ALTER TABLE leagues ADD COLUMN start_week integer DEFAULT NULL;
