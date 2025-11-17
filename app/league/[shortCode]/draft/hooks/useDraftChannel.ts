"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";

export function useDraftChannel(onPickMade?: () => void) {
    const { draft, currentUserId, refreshMyRoster, refreshMyQueue } = useDraft();
    const draftId = draft?.id;

    const onPickMadeRef = useRef(onPickMade);
    useEffect(() => {
        onPickMadeRef.current = onPickMade;
    }, [onPickMade]);

    useEffect(() => {
        if (!draftId) return;

        const supabase = createClient();
        const channelDraftPicks = supabase.channel(`drafts:${draftId}:draft_picks`, {
            config: { private: true }
        });

        const channelDraftQueues = supabase.channel(`draft:${draftId}:queues`, {
            config: { private: true }
        });

        channelDraftPicks.on(
            'broadcast',
            { event: '*' },
            (payload) => {
                console.log('🔔 picks broadcast payload', payload);
                refreshMyRoster();
                onPickMadeRef.current?.();
            }
        );

        channelDraftQueues.on(
            'broadcast',
            { event: '*' },
            (payload) => {
                console.log('🔔 queue broadcast payload', payload);
                refreshMyQueue();
            }
        );

        channelDraftPicks.subscribe((status) => {
            if (status === 'SUBSCRIBED') console.log('✅ subscribed to picks broadcasts');
            if (status === 'CHANNEL_ERROR') console.log('⚠️ failed to subscribe to picks broadcasts', status, draftId, currentUserId);
        });

        channelDraftQueues.subscribe((status) => {
            if (status === 'SUBSCRIBED') console.log('✅ subscribed to queues broadcasts');
            if (status === 'CHANNEL_ERROR') console.log('⚠️ failed to subscribe to queues broadcasts', status, draftId, currentUserId);
        });

        return () => {
            supabase.removeChannel(channelDraftPicks);
            supabase.removeChannel(channelDraftQueues);
        }
    }, [draftId, refreshMyRoster, refreshMyQueue])
}