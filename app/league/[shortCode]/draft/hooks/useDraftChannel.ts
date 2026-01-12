"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";
import { Draft } from "@/lib/types";

export function useDraftChannel(
  onPickMade?: () => void,
  onDraftEnd?: () => void,
  onPicksChanged?: () => void
) {
  const { draft, refreshMyRoster, refreshMyQueue, refreshDraft } = useDraft();
  const draftId = draft?.id;

  const onPicksChangedRef = useRef(onPicksChanged);

  const onPickMadeRef = useRef(onPickMade);
  const onDraftEndRef = useRef(onDraftEnd);
  const prevRoundRef = useRef<number | null>(null);

  useEffect(() => {
    onPickMadeRef.current = onPickMade;
    onDraftEndRef.current = onDraftEnd;
    onPicksChangedRef.current = onPicksChanged;
  }, [onPickMade, onDraftEnd, onPicksChanged]);

  useEffect(() => {
    if (!draftId || !draft) {
      prevRoundRef.current = null;
      return;
    }

    const currentRound = draft.current_round ?? 0;
    const totalRounds = draft.total_rounds;
    const prevRound = prevRoundRef.current;

    if (
      currentRound > totalRounds &&
      (prevRound === null || prevRound <= totalRounds)
    ) {
      onDraftEndRef.current?.();
    }

    prevRoundRef.current = currentRound;
  }, [draftId, draft?.current_round, draft?.total_rounds]);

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

    // Subscribe to draft_picks table changes
    const channelDraftPicksDB = supabase
      .channel(`draft-picks-db:${draftId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "draft_picks",
          filter: `draft_id=eq.${draftId}`,
        },
        (payload: any) => {
          try {
            onPicksChangedRef.current?.();
          } catch (error) {
            console.error("[useDraftChannel] ❌ Error in onPicksChanged callback", {
              error,
              errorMessage: error instanceof Error ? error.message : String(error),
              errorStack: error instanceof Error ? error.stack : undefined,
              draftId,
            });
          }
        }
      )
      .subscribe((status: string, err?: any) => {
        logSubscriptionStatus("draft-picks-db", status, err);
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
        supabase.removeChannel(channelDraftPicksDB);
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
