"use client";

import { useEffect, useRef } from "react";
import { createClient } from "@/lib/database/client";
import { useDraft } from "../context/DraftContext";

export function useDraftChannel(onPickMade?: () => void) {
    const { draft, refreshMyRoster, refreshMyQueue, refreshDraft } = useDraft();
    const draftId = draft?.id;

    const onPickMadeRef = useRef(onPickMade);
    useEffect(() => {
        onPickMadeRef.current = onPickMade;
    }, [onPickMade]);

    useEffect(() => {
        if (!draftId) return;

        const supabase = createClient();

        const channelDraft = supabase.channel(`draft:${draftId}`)


        const channelDraftPicks = supabase.channel(`drafts:${draftId}:draft_picks`, {
            config: { private: true }
        });

        const channelDraftQueues = supabase.channel(`draft:${draftId}:queues`, {
            config: { private: true }
        });
        
        channelDraft.on(
            'broadcast',
            { event: '*' },
            (payload) => {
                console.log('🔔 draft broadcast payload', payload);
                refreshDraft();
            }
        );
 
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

        channelDraft.subscribe((status) => {
            if (status === 'SUBSCRIBED') console.log('✅ subscribed to drafts table updates');
            if (status === 'CHANNEL_ERROR') console.log('⚠️ failed to subscribe to drafts table updates', status);
        });

        channelDraftPicks.subscribe((status) => {
            if (status === 'SUBSCRIBED') console.log('✅ subscribed to picks broadcasts');
            if (status === 'CHANNEL_ERROR') console.log('⚠️ failed to subscribe to picks broadcasts', status);
        });

        channelDraftQueues.subscribe((status) => {
            if (status === 'SUBSCRIBED') console.log('✅ subscribed to queues broadcasts');
            if (status === 'CHANNEL_ERROR') console.log('⚠️ failed to subscribe to queues broadcasts', status);
        });

        return () => {
            supabase.removeChannel(channelDraft);
            supabase.removeChannel(channelDraftPicks);
            supabase.removeChannel(channelDraftQueues);
        }
    }, [draftId, refreshMyRoster, refreshMyQueue, refreshDraft])
}