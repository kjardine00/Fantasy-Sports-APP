"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";
import { Draft } from "@/lib/types/database_types";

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

    const currentRound = draft.current_round;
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
    if (!draftId) return;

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
      console.log("🔔 draft broadcast payload", payload);
      refreshDraft();
    });

    channelDraftPicks.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("🔔 picks broadcast payload", payload);
      refreshMyRoster();
      onPickMadeRef.current?.();
    });

    channelDraftQueues.on("broadcast", { event: "*" }, (payload: any) => {
      console.log("🔔 queue broadcast payload", payload);
      refreshMyQueue();
    });

    channelDraft.subscribe((status: string) => {
      if (status === "SUBSCRIBED")
        console.log("✅ subscribed to drafts table updates", draftId);
      if (status === "CHANNEL_ERROR")
        console.log("⚠️ failed to subscribe to drafts table updates", status);
    });

    channelDraftPicks.subscribe((status: string) => {
      if (status === "SUBSCRIBED")
        console.log("✅ subscribed to picks broadcasts");
      if (status === "CHANNEL_ERROR")
        console.log("⚠️ failed to subscribe to picks broadcasts", status);
    });

    channelDraftQueues.subscribe((status: string) => {
      if (status === "SUBSCRIBED")
        console.log("✅ subscribed to queues broadcasts");
      if (status === "CHANNEL_ERROR")
        console.log("⚠️ failed to subscribe to queues broadcasts", status);
    });

    return () => {
      supabase.removeChannel(channelDraft);
      supabase.removeChannel(channelDraftPicks);
      supabase.removeChannel(channelDraftQueues);
    };
  }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft]);
}
