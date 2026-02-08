"use client";

import { useEffect, useRef } from "react";
import { useLeague } from "./LeagueContext";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";

const ALERT_DURATION_MS = 60 * 1000; // 1 minute

/**
 * When the league's first matchup week hasn't started yet, shows an info alert
 * that lingers for one minute. Runs once per layout mount (when entering league section).
 */
export default function StartWeekAlertTrigger() {
  const { league, currentWeekNumber } = useLeague();
  const { addAlert } = useAlert();
  const hasTriggered = useRef(false);

  const startWeek = league?.start_week ?? null;
  const shouldShow =
    startWeek != null &&
    (currentWeekNumber == null || currentWeekNumber < startWeek);

  useEffect(() => {
    if (!shouldShow || hasTriggered.current) return;
    hasTriggered.current = true;
    addAlert({
      message: `Matchups and Scoring will start in Week ${startWeek}. Make sure to set your lineup before then!`,
      type: AlertType.INFO,
      duration: ALERT_DURATION_MS,
    });
  }, [shouldShow, startWeek, addAlert]);

  return null;
}
