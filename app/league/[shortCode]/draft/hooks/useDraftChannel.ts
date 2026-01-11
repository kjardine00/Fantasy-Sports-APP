"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";
import { Draft } from "@/lib/types";

export function useDraftChannel(
  onPickMade?: () => void,
  onDraftEnd?: () => void
) {
  const { draft, refreshMyRoster, refreshMyQueue, refreshDraft } = useDraft();
  const draftId = draft?.id;

  const onPickMadeRef = useRef(onPickMade);
  const onDraftEndRef = useRef(onDraftEnd);
  const prevRoundRef = useRef<number | null>(null);

  useEffect(() => {
    console.log("[useDraftChannel] Callback refs updated", {
      hasOnPickMade: !!onPickMade,
      hasOnDraftEnd: !!onDraftEnd,
    });
    onPickMadeRef.current = onPickMade;
    onDraftEndRef.current = onDraftEnd;
  }, [onPickMade, onDraftEnd]);

  useEffect(() => {
    if (!draftId || !draft) {
      console.log("[useDraftChannel] Draft end check skipped - no draftId or draft", {
        draftId,
        hasDraft: !!draft,
      });
      prevRoundRef.current = null;
      return;
    }

    const currentRound = draft.current_round ?? 0;
    const totalRounds = draft.total_rounds;
    const prevRound = prevRoundRef.current;

    console.log("[useDraftChannel] Draft round check", {
      draftId,
      currentRound,
      totalRounds,
      prevRound,
    });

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
    console.log("[useDraftChannel] Effect running", {
      draftId,
      hasDraft: !!draft,
      timestamp: new Date().toISOString(),
    });

    if (!draftId) {
      console.log("[useDraftChannel] ⚠️ No draftId - skipping subscription setup");
      return;
    }

    console.log("[useDraftChannel] Creating Supabase client and channels", {
      draftId,
    });
    const supabase = createClient();

    const channelDraft = supabase.channel(`draft:${draftId}`);
    console.log("[useDraftChannel] Created channelDraft", {
      channelName: `draft:${draftId}`,
    });

    const channelDraftPicks = supabase.channel(
      `drafts:${draftId}:draft_picks`,
      {
        config: { private: true },
      }
    );
    console.log("[useDraftChannel] Created channelDraftPicks", {
      channelName: `drafts:${draftId}:draft_picks`,
      isPrivate: true,
    });

    const channelDraftQueues = supabase.channel(`draft:${draftId}:queues`, {
      config: { private: true },
    });
    console.log("[useDraftChannel] Created channelDraftQueues", {
      channelName: `draft:${draftId}:queues`,
      isPrivate: true,
    });

    channelDraft.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 draft broadcast received", {
        channel: `draft:${draftId}`,
        payload,
        timestamp: new Date().toISOString(),
      });
      console.log("[useDraftChannel] Calling refreshDraft()");
      try {
        refreshDraft();
        console.log("[useDraftChannel] ✅ refreshDraft() completed");
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshDraft()", error);
      }
    });

    channelDraftPicks.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 picks broadcast received", {
        channel: `drafts:${draftId}:draft_picks`,
        payload,
        timestamp: new Date().toISOString(),
      });
      console.log("[useDraftChannel] Calling refreshMyRoster() and onPickMade callback");
      try {
        refreshMyRoster();
        console.log("[useDraftChannel] ✅ refreshMyRoster() completed");
        onPickMadeRef.current?.();
        console.log("[useDraftChannel] ✅ onPickMade callback executed");
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in picks broadcast handler", error);
      }
    });

    channelDraftQueues.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 queue broadcast received", {
        channel: `draft:${draftId}:queues`,
        payload,
        timestamp: new Date().toISOString(),
      });
      console.log("[useDraftChannel] Calling refreshMyQueue()");
      try {
        refreshMyQueue();
        console.log("[useDraftChannel] ✅ refreshMyQueue() completed");
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshMyQueue()", error);
      }
    });

    channelDraft.subscribe((status: string, err?: any) => {
      console.log("[useDraftChannel] channelDraft subscription status changed", {
        channel: `draft:${draftId}`,
        status,
        error: err,
        timestamp: new Date().toISOString(),
      });
      if (status === "SUBSCRIBED") {
        console.log("[useDraftChannel] ✅ subscribed to drafts table updates", draftId);
      } else if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ failed to subscribe to drafts table updates", {
          status,
          error: err,
          draftId,
        });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ subscription to drafts table updates timed out", {
          status,
          draftId,
        });
      } else if (status === "CLOSED") {
        console.log("[useDraftChannel] 🔒 channelDraft closed", { draftId });
      } else {
        console.log("[useDraftChannel] channelDraft status:", status);
      }
    });

    channelDraftPicks.subscribe((status: string, err?: any) => {
      console.log("[useDraftChannel] channelDraftPicks subscription status changed", {
        channel: `drafts:${draftId}:draft_picks`,
        status,
        error: err,
        timestamp: new Date().toISOString(),
      });
      if (status === "SUBSCRIBED") {
        console.log("[useDraftChannel] ✅ subscribed to picks broadcasts");
      } else if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ failed to subscribe to picks broadcasts", {
          status,
          error: err,
        });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ subscription to picks broadcasts timed out", {
          status,
        });
      } else if (status === "CLOSED") {
        console.log("[useDraftChannel] 🔒 channelDraftPicks closed");
      } else {
        console.log("[useDraftChannel] channelDraftPicks status:", status);
      }
    });

    channelDraftQueues.subscribe((status: string, err?: any) => {
      console.log("[useDraftChannel] channelDraftQueues subscription status changed", {
        channel: `draft:${draftId}:queues`,
        status,
        error: err,
        timestamp: new Date().toISOString(),
      });
      if (status === "SUBSCRIBED") {
        console.log("[useDraftChannel] ✅ subscribed to queues broadcasts");
      } else if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ failed to subscribe to queues broadcasts", {
          status,
          error: err,
        });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ subscription to queues broadcasts timed out", {
          status,
        });
      } else if (status === "CLOSED") {
        console.log("[useDraftChannel] 🔒 channelDraftQueues closed");
      } else {
        console.log("[useDraftChannel] channelDraftQueues status:", status);
      }
    });

    return () => {
      console.log("[useDraftChannel] 🧹 Cleanup: removing channels", {
        draftId,
        timestamp: new Date().toISOString(),
      });
      try {
        supabase.removeChannel(channelDraft);
        console.log("[useDraftChannel] ✅ Removed channelDraft");
        supabase.removeChannel(channelDraftPicks);
        console.log("[useDraftChannel] ✅ Removed channelDraftPicks");
        supabase.removeChannel(channelDraftQueues);
        console.log("[useDraftChannel] ✅ Removed channelDraftQueues");
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error during cleanup", error);
      }
    };
  }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft]);
}
