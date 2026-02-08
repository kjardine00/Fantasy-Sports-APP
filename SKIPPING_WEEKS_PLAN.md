# Skipping Weeks — Todo List

Draft completes mid-week → matchups and scoring start **next week**. One message so users know when.

---

## DB

- [x] Migration: add `leagues.start_week` (integer, nullable, default NULL). No backfill.
- [x] Add DB function `get_current_calendar_week()` (mirror `lib/services/stats/week-calculator.ts`, returns 1–7).
- [x] In `create_matchups_on_draft_completion`: when creating matchups, set `start_week = get_current_calendar_week() + 1` on the league (only if `start_week IS NULL`).
- [x] In `create_matchups_on_draft_completion`: create matchups from `v_start_week` to `v_start_week + 6` capped at 7 (not 1..7). Use `COALESCE(start_week, 1)` for existing leagues.

---

## App

- [x] Load `league.start_week` wherever league is loaded (e.g. dashboard, schedule).
- [x] When `start_week` is set and (no matchups yet **or** current week < start_week), show: *"Matchups and scoring begin in Week [start_week]."* (or *"Your first matchup is Week [start_week]."*).

---

## Do not change

- Cron, `update_matchup_winners_for_week`, `sync_matchup_scores_on_roster_snapshot_points`, `findWeek()`, team page week logic, trade service, standings.
