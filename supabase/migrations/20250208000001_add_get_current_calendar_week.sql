-- Migration: Add get_current_calendar_week() for skipping weeks
-- Date: 2025-02-08
-- Description: Returns 1-7 for current calendar week (UTC, Monday-based).
--              Mirrors lib/services/stats/week-calculator.ts.
--              Season starts 2026-02-08 (Monday). Week 7 = floating. Returns NULL before season.

CREATE OR REPLACE FUNCTION get_current_calendar_week()
RETURNS integer
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_now_utc     date;
  v_monday      date;
  v_season_start date := '2026-02-08';
  v_diff_days   integer;
  v_week_number integer;
BEGIN
  -- Current date in UTC
  v_now_utc := (current_timestamp AT TIME ZONE 'UTC')::date;
  -- Monday of current week (PostgreSQL date_trunc('week') uses Monday)
  v_monday := (date_trunc('week', v_now_utc::timestamp))::date;

  IF v_monday < v_season_start THEN
    RETURN NULL;  -- Before season start
  END IF;

  v_diff_days := v_monday - v_season_start;
  v_week_number := (v_diff_days / 7) + 1;

  IF v_week_number <= 6 THEN
    RETURN v_week_number;
  END IF;
  -- Week 7+ all map to week 7 (floating)
  RETURN 7;
END;
$$;
