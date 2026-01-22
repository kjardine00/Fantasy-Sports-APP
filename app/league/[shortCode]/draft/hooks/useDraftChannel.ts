"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";
import { Draft } from "@/lib/types";

export function useDraftChannel(
  onPickMade?: () => void,
  onPicksChanged?: () => void
) {
  const { draft, refreshMyRoster, refreshMyQueue, refreshDraft } = useDraft();
  const draftId = draft?.id;

  const onPicksChangedRef = useRef(onPicksChanged);
  const onPickMadeRef = useRef(onPickMade);

  useEffect(() => {
    onPickMadeRef.current = onPickMade;
    onPicksChangedRef.current = onPicksChanged;
  }, [onPickMade, onPicksChanged]);

  useEffect(() => {
    if (!draftId) {
      return;
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("[useDraftChannel] ❌ Missing Supabase environment variables", {
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseKey,
      });
    }

    const supabase = createClient();

    // Helper function to log subscription status
    const logSubscriptionStatus = (
      channelName: string,
      status: string,
      err?: any
    ) => {
      if (status === "CHANNEL_ERROR") {
        const logData = {
          channelName,
          status,
          draftId,
          timestamp: new Date().toISOString(),
          error: err ? {
            message: err?.message || String(err),
            code: err?.code,
            details: err?.details,
            hint: err?.hint,
            stack: err?.stack,
          } : undefined,
        };
        console.error(`[useDraftChannel] ⚠️ ${channelName} - CHANNEL_ERROR`, logData);
      }
    };

    const channelDraft = supabase.channel(`draft:${draftId}`);
    const channelDraftPicks = supabase.channel(
      `drafts:${draftId}:draft_picks`,
      {
        config: { private: true },
      }
    );
    const channelDraftQueues = supabase.channel(`draft:${draftId}:queues`, {
      config: { private: true },
    });

    // Set up broadcast listeners
    channelDraft.on("broadcast", { event: "*" }, (payload: any) => {
      try {
        refreshDraft();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshDraft()", {
          error,
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
          draftId,
        });
      }
    });

    channelDraftPicks.on("broadcast", { event: "*" }, (payload: any) => {
      try {
        refreshMyRoster();
        onPickMadeRef.current?.();
        onPicksChangedRef.current?.();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in picks broadcast handler", {
          error,
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
          draftId,
        });
      }
    });

    channelDraftQueues.on("broadcast", { event: "*" }, (payload: any) => {
      try {
        refreshMyQueue();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshMyQueue()", {
          error,
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
          draftId,
        });
      }
    });

    channelDraft.subscribe((status: string, err?: any) => {
      logSubscriptionStatus("draft", status, err);
    });

    channelDraftPicks.subscribe((status: string, err?: any) => {
      logSubscriptionStatus("draft-picks", status, err);
    });

    channelDraftQueues.subscribe((status: string, err?: any) => {
      logSubscriptionStatus("draft-queues", status, err);
    });

    return () => {
      try {
        supabase.removeChannel(channelDraft);
        supabase.removeChannel(channelDraftPicks);
        supabase.removeChannel(channelDraftQueues);
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error during cleanup", {
          error,
          errorMessage: error instanceof Error ? error.message : String(error),
          errorStack: error instanceof Error ? error.stack : undefined,
          draftId,
        });
      }
    };
  }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft, onPicksChanged]);
}
