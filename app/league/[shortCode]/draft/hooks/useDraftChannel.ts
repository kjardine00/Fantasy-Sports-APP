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
      console.log("[useDraftChannel] 🎯 Draft ended - calling onDraftEnd callback");
      onDraftEndRef.current?.();
    }

    prevRoundRef.current = currentRound;
  }, [draftId, draft?.current_round, draft?.total_rounds]);

  useEffect(() => {
    if (!draftId) {
      console.log("[useDraftChannel] ⏸️ No draftId, skipping channel setup");
      return;
    }

    // Log environment check
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    console.log("[useDraftChannel] 🔧 Initializing realtime subscriptions", {
      draftId,
      hasSupabaseUrl: !!supabaseUrl,
      hasSupabaseKey: !!supabaseKey,
      supabaseUrlLength: supabaseUrl?.length || 0,
      timestamp: new Date().toISOString(),
    });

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

      switch (status) {
        case "SUBSCRIBED":
          console.log(`[useDraftChannel] ✅ ${channelName} - SUBSCRIBED`, logData);
          break;
        case "TIMED_OUT":
          console.warn(`[useDraftChannel] ⏱️ ${channelName} - TIMED_OUT`, logData);
          break;
        case "CHANNEL_ERROR":
          console.error(`[useDraftChannel] ⚠️ ${channelName} - CHANNEL_ERROR`, logData);
          break;
        case "CLOSED":
          console.warn(`[useDraftChannel] 🔒 ${channelName} - CLOSED`, logData);
          break;
        default:
          console.log(`[useDraftChannel] 📊 ${channelName} - ${status}`, logData);
      }
    };

    console.log("[useDraftChannel] 📡 Creating channels", { draftId });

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

    console.log("[useDraftChannel] 📡 Channels created", {
      draftId,
      channels: [
        `draft:${draftId}`,
        `drafts:${draftId}:draft_picks`,
        `draft:${draftId}:queues`,
        `draft-picks-db:${draftId}`,
      ],
    });

    // Set up broadcast listeners
    channelDraft.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 Draft broadcast received", {
        event: payload?.event,
        payload,
        draftId,
        timestamp: new Date().toISOString(),
      });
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
      console.log("[useDraftChannel] 🔔 Pick broadcast received", {
        payload,
        draftId,
        timestamp: new Date().toISOString(),
      });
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
      console.log("[useDraftChannel] 🔔 Queue broadcast received", {
        payload,
        draftId,
        timestamp: new Date().toISOString(),
      });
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
          console.log("[useDraftChannel] 🔔 Draft picks database change received", {
            event: payload.eventType,
            pickNumber: payload.new?.pick_number,
            payload,
            draftId,
            timestamp: new Date().toISOString(),
          });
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
      console.log("[useDraftChannel] 🧹 Cleaning up channels", { draftId });
      try {
        supabase.removeChannel(channelDraft);
        supabase.removeChannel(channelDraftPicks);
        supabase.removeChannel(channelDraftQueues);
        supabase.removeChannel(channelDraftPicksDB);
        console.log("[useDraftChannel] ✅ Channels cleaned up", { draftId });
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
