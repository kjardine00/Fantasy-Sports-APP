"use client";

import React, { useState, useEffect, useCallback, ReactNode } from "react";
import { Draft, DraftPick, LeagueMember } from "@/lib/types";
import { getActiveDraftAction, getDraftByLeagueIDAction, getUserQueueAction, getDraftPicksAction } from "@/lib/server_actions/draft_actions";
import { getAllLeagueMembersAction } from "@/lib/server_actions/member_actions";
import { createClient } from "@/lib/database/client";
import { useLeague } from "../../LeagueContext";
import { DraftContext, DraftContextType, QueueItemWithPlayer, RosterItemWithPlayer } from "./DraftContext";

interface DraftProviderProps {
    children: ReactNode;
}

export const DraftProvider: React.FC<DraftProviderProps> = ({ children }) => {
    const { league, profile, isCommissioner } = useLeague()
    const leagueId = league?.id;
    const currentUserId = profile?.auth_id

    const [draft, setDraft] = useState<Draft | null>(null)
    const [myQueue, setMyQueue] = useState<QueueItemWithPlayer[]>([])
    const [myRoster, setMyRoster] = useState<RosterItemWithPlayer[]>([])
    /** Members with up-to-date draft_pick_order when draft is in_progress; prevents draft order desync. */
    const [membersForDraft, setMembersForDraft] = useState<LeagueMember[] | null>(null)

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isDraftEnded, setIsDraftEnded] = useState(false)

    // Fetch draft metadata (current pick, round, timer, status)
    const refreshDraft = useCallback(async () => {
        if (!league?.id) {
            setError("League ID not found")
            setIsLoading(false)
            return;
        }

        try {
            // Try to get active draft first
            const result = await getActiveDraftAction(league.id!);

            if (result.data) {
                setDraft(result.data);
                setError(null);
                return;
            }

            // Fallback: Try to get draft by league ID (regardless of active status)
            const fallbackResult = await getDraftByLeagueIDAction(league.id!);
            
            if (fallbackResult.data) {
                setDraft(fallbackResult.data);
                setError(null);
            } else {
                setError(fallbackResult.error || "Draft data not available");
                setDraft(null);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to fetch draft";
            setError(errorMessage);
            setDraft(null);
        } finally {
            setIsLoading(false);
        }
    }, [league?.id]);

    // Fetch the current queue
    const refreshMyQueue = useCallback(async () => {
        if (!draft?.id || !currentUserId) {
            setMyQueue([]);
            return;
        }

        try {
            const queue = await getUserQueueAction(draft.id);
            setMyQueue(queue || []);
        } catch (err) {
            console.error("❌ Failed to fetch current queue:", err);
            setMyQueue([]);
        }
    }, [draft?.id, currentUserId])

    // Fetch the current picks in the user's roster
    const refreshMyRoster = useCallback(async () => {
        if (!draft?.id || !currentUserId) {
            setMyRoster([]);
            return;
        }

        try {
            const roster = await getDraftPicksAction(draft.id);

            if (roster.data) {
                // Filter to current user's picks (already enriched)
                const myPicks = roster.data.filter((pick: RosterItemWithPlayer) => pick.user_id === currentUserId)
                setMyRoster(myPicks)
            } else {
                setMyRoster([]);
            }

        } catch (err) {
            console.error("❌ Failed to fetch roster:", err);
            setMyRoster([]);
        }
    }, [draft?.id, currentUserId])

    // Initial load
    useEffect(() => {
        if (!leagueId) {
            setIsLoading(false)
            return;
        }

        setIsLoading(true)
        refreshDraft();
    }, [leagueId, refreshDraft])

    useEffect(() => {
        if (draft?.id && currentUserId) {
            refreshMyQueue()
            refreshMyRoster()
        } else {
            setMyQueue([])
            setMyRoster([])
        }
    }, [draft?.id, currentUserId, refreshMyQueue, refreshMyRoster])

    // Detect draft end: check status === 'completed'
    useEffect(() => {
        if (!draft) {
            setIsDraftEnded(false);
            return;
        }

        const ended = draft.status === 'completed';
        
        setIsDraftEnded(ended);
    }, [draft?.status])

    // When draft is in_progress, fetch members so draft order uses up-to-date draft_pick_order.
    // Layout-only allMembers can be stale if the user had the page open before draft start.
    useEffect(() => {
        if (!leagueId || draft?.status !== "in_progress") {
            setMembersForDraft(null);
            return;
        }
        let cancelled = false;
        getAllLeagueMembersAction(leagueId)
            .then((members) => {
                if (!cancelled) setMembersForDraft(members);
            })
            .catch(() => {
                if (!cancelled) setMembersForDraft(null);
            });
        return () => {
            cancelled = true;
        };
    }, [leagueId, draft?.status]);

    // Subscribe to database changes for draft updates
    useEffect(() => {
        if (!leagueId || !draft?.id) {
            return;
        }

        const supabase = createClient();
        const channelName = `draft-updates:${draft.id}`;
        const channel = supabase.channel(channelName);

        channel
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'drafts',
                    filter: `id=eq.${draft.id}`,
                },
                (payload) => {
                    refreshDraft();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [leagueId, draft?.id, refreshDraft]);

    // Optimistically update deadline (for immediate timer update after auto-pick)
    const updateDeadlineOptimistically = useCallback((newDeadline: string) => {
        if (draft) {
            setDraft({ ...draft, pick_deadline: newDeadline });
        }
    }, [draft]);

    const contextValue: DraftContextType = {
        // State
        draft,
        myQueue,
        myRoster,
        membersForDraft,
        isLoading,
        error,
        isDraftEnded,

        // Helper data
        leagueId: leagueId ?? '',
        currentUserId: currentUserId ?? '',
        isCommissioner,

        // Actions
        refreshDraft,
        refreshMyQueue,
        refreshMyRoster,
        updateDeadlineOptimistically,
    };

    return (
        <DraftContext.Provider value={contextValue} >
            {children}
        </DraftContext.Provider>
    )
}
