"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { startDraftNowAction } from "@/lib/server_actions/draft_actions";

interface UseDraftStartParams {
  draftId: string | null;
  leagueId: string;
  leagueShortCode: string;
  sendBroadcast: (event: string, payload: any) => void;
  onSuccess?: () => void;
}

interface UseDraftStartReturn {
  startDraft: () => Promise<void>;
  isStarting: boolean;
  error: string | null;
}

export function useDraftStart({
  draftId,
  leagueId,
  leagueShortCode,
  sendBroadcast,
  onSuccess,
}: UseDraftStartParams): UseDraftStartReturn {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const startDraft = async () => {
    if (!draftId) {
      setError("No draft ID available");
      return;
    }

    setIsStarting(true);
    setError(null);

    try {
      // Start the draft
      const result = await startDraftNowAction(draftId);

      if (result.error) {
        setError(result.error);
        setIsStarting(false);
        return;
      }

      setIsStarting(false);

      // Send broadcast to notify all other users
      // Note: Supabase broadcasts don't echo to the sender, so the commissioner
      // won't receive their own broadcast and needs to redirect manually
      try {
        sendBroadcast("draft-started", {
          draftId,
          leagueShortCode,
        });
      } catch (err) {
        // Silently fail - broadcast is non-critical
        console.error("Failed to send broadcast:", err);
      }

      // Call success callback to close modal
      if (onSuccess) {
        onSuccess();
      }

      // Manually redirect the commissioner (broadcast sender) since they won't
      // receive their own broadcast event
      router.push(`/league/${leagueShortCode}/draft`);

    } catch (err) {
      console.error("Error starting draft:", err);
      setError(err instanceof Error ? err.message : "Failed to start draft");
      setIsStarting(false);
    }
  };

  return {
    startDraft,
    isStarting,
    error,
  };
}

