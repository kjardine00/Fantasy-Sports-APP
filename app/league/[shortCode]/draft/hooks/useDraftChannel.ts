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
    onPickMadeRef.current = onPickMade;
    onDraftEndRef.current = onDraftEnd;
  }, [onPickMade, onDraftEnd]);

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
      return;
    }

    const supabase = createClient();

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

    channelDraft.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 Draft broadcast received", { event: payload?.event });
      try {
        refreshDraft();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshDraft()", error);
      }
    });

    channelDraftPicks.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 Pick broadcast received");
      try {
        refreshMyRoster();
        onPickMadeRef.current?.();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in picks broadcast handler", error);
      }
    });

    channelDraftQueues.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("[useDraftChannel] 🔔 Queue broadcast received");
      try {
        refreshMyQueue();
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error in refreshMyQueue()", error);
      }
    });

    channelDraft.subscribe((status: string, err?: any) => {
      if (status === "SUBSCRIBED") {
        console.log("[useDraftChannel] ✅ Subscribed to draft channel", { draftId });
      } else if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ Draft channel subscription error", { error: err, draftId });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ Draft channel subscription timed out", { draftId });
      }
    });

    channelDraftPicks.subscribe((status: string, err?: any) => {
      if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ Picks channel subscription error", { error: err });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ Picks channel subscription timed out");
      }
    });

    channelDraftQueues.subscribe((status: string, err?: any) => {
      if (status === "CHANNEL_ERROR") {
        console.error("[useDraftChannel] ⚠️ Queues channel subscription error", { error: err });
      } else if (status === "TIMED_OUT") {
        console.warn("[useDraftChannel] ⏱️ Queues channel subscription timed out");
      }
    });

    return () => {
      try {
        supabase.removeChannel(channelDraft);
        supabase.removeChannel(channelDraftPicks);
        supabase.removeChannel(channelDraftQueues);
      } catch (error) {
        console.error("[useDraftChannel] ❌ Error during cleanup", error);
      }
    };
  }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft]);
}
