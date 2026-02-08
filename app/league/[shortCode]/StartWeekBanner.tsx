"use client";

import { useLeague } from "./LeagueContext";

/**
 * Banner shown when the league's first matchup week hasn't started yet
 * (league.start_week is set and current week < start_week).
 */
export default function StartWeekBanner() {
  const { league, currentWeekNumber } = useLeague();
  const startWeek = league?.start_week ?? null;
  const show =
    startWeek != null &&
    (currentWeekNumber == null || currentWeekNumber < startWeek);

  if (!show) return null;

  return (
    <div className="mx-4 mt-4 rounded-lg bg-linear-to-br from-base-200 to-base-300 px-4 py-3 text-sm text-base-content">
      <p className="font-medium">
        Matchups and scoring begin in Week {startWeek}. Set your lineup before then.
      </p>
    </div>
  );
}
