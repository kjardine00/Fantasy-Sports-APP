"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { startJoinableDemoDraftAction } from "@/lib/server_actions/draft_actions";

export const JOINABLE_DEMO_COUNTDOWN_SECONDS = 15;

interface UseJoinableDemoAutoStartParams {
  enabled: boolean;
  draftId: string | null;
  leagueShortCode: string;
}

interface UseJoinableDemoAutoStartReturn {
  secondsRemaining: number;
  isStarting: boolean;
  error: string | null;
}

export function useJoinableDemoAutoStart({
  enabled,
  draftId,
  leagueShortCode,
}: UseJoinableDemoAutoStartParams): UseJoinableDemoAutoStartReturn {
  const router = useRouter();
  const [secondsRemaining, setSecondsRemaining] = useState(
    JOINABLE_DEMO_COUNTDOWN_SECONDS
  );
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const startedAt = Date.now();
    const updateRemaining = () => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      setSecondsRemaining(
        Math.max(0, JOINABLE_DEMO_COUNTDOWN_SECONDS - elapsedSeconds)
      );
    };

    updateRemaining();
    const intervalId = window.setInterval(updateRemaining, 250);
    return () => window.clearInterval(intervalId);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || secondsRemaining > 0 || !draftId || startedRef.current) {
      return;
    }

    startedRef.current = true;
    setIsStarting(true);
    setError(null);

    void (async () => {
      try {
        const result = await startJoinableDemoDraftAction(draftId);
        if (result.error) {
          startedRef.current = false;
          setIsStarting(false);
          setError(result.error);
          return;
        }

        router.push(`/league/${leagueShortCode}/draft`);
      } catch (err) {
        startedRef.current = false;
        setIsStarting(false);
        setError(err instanceof Error ? err.message : "Failed to start draft");
      }
    })();
  }, [enabled, secondsRemaining, draftId, leagueShortCode, router]);

  return {
    secondsRemaining,
    isStarting,
    error,
  };
}
