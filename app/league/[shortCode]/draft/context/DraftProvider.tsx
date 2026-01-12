"use client";

import React, { useState, useEffect, useCallback, ReactNode } from "react";
import { Draft, DraftPick } from "@/lib/types";
import { getActiveDraftAction, getDraftByLeagueIDAction, getUserQueueAction, getDraftPicksAction } from "@/lib/server_actions/draft_actions";
import { createClient } from "@/lib/database/client";
import { useLeague } from "../../LeagueContext";
import { DraftContext, DraftContextType, QueueItemWithPlayer, RosterItemWithPlayer } from "./DraftContext";

interface DraftProviderProps {
    children: ReactNode;
}

export const DraftProvider: React.FC<DraftProviderProps> = ({ children }) => {
    const { league, profile, isCommissioner } = useLeague()
    const leagueId = league?.id;
    const currentUserId = profile?.auth_id // I don't think this works because this is their profile id not their auth id. 

    const [draft, setDraft] = useState<Draft | null>(null)
    const [myQueue, setMyQueue] = useState<QueueItemWithPlayer[]>([])
    const [myRoster, setMyRoster] = useState<RosterItemWithPlayer[]>([])

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Fetch draft metadata (current pick, round, timer, status)
    // Includes retry logic to handle timing issues when draft is just starting
    const refreshDraft = useCallback(async () => {
        console.log("[DraftProvider] refreshDraft called", { leagueId: league?.id });
        
        if (!league?.id) {
            console.error("[DraftProvider] ❌ No league ID");
            setError("League ID not found")
            setIsLoading(false)
            return;
        }

        const maxRetries = 3;
        const retryDelayMs = 300;
        let lastError: string | null = null;

        // First, try to get active draft (preferred method)
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                console.log("[DraftProvider] Attempting getActiveDraftAction", { attempt: attempt + 1, maxRetries, leagueId: league.id });
                const result = await getActiveDraftAction(league.id!);

                if (result.error) {
                    lastError = result.error;
                    console.log("[DraftProvider] getActiveDraftAction returned error", { attempt: attempt + 1, error: result.error });
                    // If it's an error and we haven't exhausted retries, continue
                    // This handles cases where draft data isn't immediately available
                    if (attempt < maxRetries - 1) {
                        await new Promise(resolve => setTimeout(resolve, retryDelayMs));
                        continue;
                    }
                    // Last attempt failed - try fallback
                    break;
                }

                if (result.data) {
                    console.log("[DraftProvider] getActiveDraftAction returned data", { 
                        attempt: attempt + 1, 
                        draftId: result.data.id, 
                        is_active: result.data.is_active,
                        current_user_id: result.data.current_user_id 
                    });
                    // Check if draft is active (for initial load after redirect)
                    if (result.data.is_active) {
                        setDraft(result.data);
                        setError(null);
                        console.log("[DraftProvider] ✅ Draft loaded successfully (active)", { draftId: result.data.id });
                        return; // Success!
                    } else {
                        // Draft exists but not active yet - retry if we have attempts left
                        if (attempt < maxRetries - 1) {
                            console.log("[DraftProvider] Draft not active yet, retrying...", { attempt: attempt + 1 });
                            await new Promise(resolve => setTimeout(resolve, retryDelayMs));
                            continue;
                        }
                        // Last attempt - draft not active yet, but set it anyway
                        setDraft(result.data);
                        setError(null);
                        console.log("[DraftProvider] Draft loaded but not active (last attempt)", { draftId: result.data.id });
                        return;
                    }
                } else {
                    // No data returned - retry if we have attempts left
                    console.log("[DraftProvider] getActiveDraftAction returned no data", { attempt: attempt + 1 });
                    if (attempt < maxRetries - 1) {
                        await new Promise(resolve => setTimeout(resolve, retryDelayMs));
                        continue;
                    }
                    // Last attempt - no data, try fallback
                    break;
                }
            } catch (err) {
                lastError = err instanceof Error ? err.message : "Failed to fetch draft";
                console.error("[DraftProvider] Exception in getActiveDraftAction", { attempt: attempt + 1, error: lastError });
                // Retry if we have attempts left
                if (attempt < maxRetries - 1) {
                    await new Promise(resolve => setTimeout(resolve, retryDelayMs));
                    continue;
                }
                // Last attempt failed - try fallback
                break;
            }
        }

        // Fallback: Try to get draft by league ID (regardless of active status)
        // This handles race conditions where draft was just activated but query hasn't seen it yet
        console.log("[DraftProvider] Trying fallback: getDraftByLeagueIDAction", { leagueId: league.id });
        try {
            const fallbackResult = await getDraftByLeagueIDAction(league.id!);
            
            if (fallbackResult.data) {
                console.log("[DraftProvider] Fallback returned data", { 
                    draftId: fallbackResult.data.id, 
                    is_active: fallbackResult.data.is_active,
                    current_user_id: fallbackResult.data.current_user_id 
                });
                // We got the draft - check if it's active
                if (fallbackResult.data.is_active) {
                    setDraft(fallbackResult.data);
                    setError(null);
                    console.log("[DraftProvider] ✅ Draft loaded via fallback (active)", { draftId: fallbackResult.data.id });
                    return; // Success with fallback!
                } else {
                    // Draft exists but not active yet
                    setDraft(fallbackResult.data);
                    setError(null);
                    console.log("[DraftProvider] Draft loaded via fallback but not active", { draftId: fallbackResult.data.id });
                    return;
                }
            } else {
                // Fallback also failed - no draft found
                console.error("[DraftProvider] ❌ Fallback also failed", { error: fallbackResult.error || lastError });
                setError(fallbackResult.error || lastError || "Draft data not available");
                setDraft(null);
            }
        } catch (err) {
            // Fallback also threw an error
            const errorMessage = err instanceof Error ? err.message : (lastError || "Failed to fetch draft");
            console.error("[DraftProvider] ❌ Fallback exception", { error: errorMessage });
            setError(errorMessage);
            setDraft(null);
        }

        setIsLoading(false);
        console.log("[DraftProvider] refreshDraft completed", { hasDraft: !!draft, isLoading: false });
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
        console.log("[DraftProvider] Initial load effect", { leagueId, hasDraft: !!draft });
        if (!leagueId) {
            console.log("[DraftProvider] No leagueId, skipping initial load");
            setIsLoading(false)
            return;
        }

        console.log("[DraftProvider] Starting initial draft fetch", { leagueId });
        setIsLoading(true)
        refreshDraft().finally(() => {
            console.log("[DraftProvider] Initial draft fetch completed", { leagueId, hasDraft: !!draft });
            setIsLoading(false)
        });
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

    // Subscribe to database changes for draft updates
    // This catches:
    // 1. When the draft becomes active (activation)
    // 2. When pick_deadline, current_pick, current_round, etc. are updated (active draft updates)
    useEffect(() => {
        if (!leagueId || !draft?.id) {
            console.log("[DraftProvider] ⏸️ Missing leagueId or draft.id, skipping subscription", {
                hasLeagueId: !!leagueId,
                hasDraftId: !!draft?.id,
            });
            return;
        }

        // Log environment check
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
        console.log("[DraftProvider] 🔧 Setting up postgres_changes subscription for draft updates", {
            leagueId,
            draftId: draft.id,
            isActive: draft.is_active,
            hasSupabaseUrl: !!supabaseUrl,
            hasSupabaseKey: !!supabaseKey,
            timestamp: new Date().toISOString(),
        });

        if (!supabaseUrl || !supabaseKey) {
            console.error("[DraftProvider] ❌ Missing Supabase environment variables", {
                hasUrl: !!supabaseUrl,
                hasKey: !!supabaseKey,
            });
        }

        const supabase = createClient();
        const channelName = `draft-updates:${draft.id}`;
        const channel = supabase.channel(channelName);

        console.log("[DraftProvider] 📡 Channel created", {
            channelName,
            draftId: draft.id,
        });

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
                    const wasInactive = !draft.is_active;
                    const isNowActive = payload.new.is_active === true;
                    
                    console.log("[DraftProvider] 🔔 Draft database update received", {
                        draftId: draft.id,
                        wasInactive,
                        isNowActive,
                        pick_deadline: payload.new.pick_deadline,
                        current_pick: payload.new.current_pick,
                        current_round: payload.new.current_round,
                        current_user_id: payload.new.current_user_id,
                        payload,
                        timestamp: new Date().toISOString(),
                    });
                    
                    try {
                        if (wasInactive && isNowActive) {
                            console.log("[DraftProvider] Draft activated via database update, refreshing...");
                        } else {
                            console.log("[DraftProvider] Active draft updated, refreshing...");
                        }
                        refreshDraft();
                    } catch (error) {
                        console.error("[DraftProvider] ❌ Error in refreshDraft() after update", {
                            error,
                            errorMessage: error instanceof Error ? error.message : String(error),
                            errorStack: error instanceof Error ? error.stack : undefined,
                            draftId: draft.id,
                        });
                    }
                }
            )
            .subscribe((status, err?: any) => {
                const logData = {
                    status,
                    draftId: draft.id,
                    channelName,
                    timestamp: new Date().toISOString(),
                    error: err ? {
                        message: err?.message || String(err),
                        code: err?.code,
                        details: err?.details,
                        hint: err?.hint,
                        stack: err?.stack,
                    } : undefined,
                };

                if (status === "SUBSCRIBED") {
                    console.log("[DraftProvider] ✅ Subscribed to draft updates", logData);
                } else if (status === "CHANNEL_ERROR") {
                    console.error("[DraftProvider] ⚠️ Draft subscription error", logData);
                } else if (status === "TIMED_OUT") {
                    console.warn("[DraftProvider] ⏱️ Draft subscription timed out", logData);
                } else if (status === "CLOSED") {
                    console.warn("[DraftProvider] 🔒 Draft subscription closed", logData);
                } else {
                    console.log("[DraftProvider] 📊 Draft subscription status", logData);
                }
            });

        return () => {
            console.log("[DraftProvider] 🧹 Cleaning up draft subscription", {
                draftId: draft.id,
                channelName,
            });
            try {
                supabase.removeChannel(channel);
                console.log("[DraftProvider] ✅ Draft subscription cleaned up", {
                    draftId: draft.id,
                });
            } catch (error) {
                console.error("[DraftProvider] ❌ Error during cleanup", {
                    error,
                    errorMessage: error instanceof Error ? error.message : String(error),
                    errorStack: error instanceof Error ? error.stack : undefined,
                    draftId: draft.id,
                });
            }
        };
    }, [leagueId, draft?.id, draft?.is_active, refreshDraft]);

    // Polling fallback: If draft exists but isn't active, poll for a short period
    // This handles cases where realtime subscription might miss the update
    useEffect(() => {
        if (!draft?.id || draft.is_active || isLoading) {
            return;
        }

        console.log("[DraftProvider] Starting polling for draft activation", { draftId: draft.id });
        
        const pollInterval = setInterval(async () => {
            console.log("[DraftProvider] Polling for draft activation", { draftId: draft.id });
            await refreshDraft();
        }, 500); // Poll every 500ms

        // Stop polling after 5 seconds (10 attempts)
        const timeout = setTimeout(() => {
            console.log("[DraftProvider] Stopping polling for draft activation", { draftId: draft.id });
            clearInterval(pollInterval);
        }, 5000);

        return () => {
            clearInterval(pollInterval);
            clearTimeout(timeout);
        };
    }, [draft?.id, draft?.is_active, isLoading, refreshDraft]);

const contextValue: DraftContextType = {
    // State
    draft,
    myQueue,
    myRoster,
    isLoading,
    error,

    // Helper data
    leagueId: leagueId ?? '',
    currentUserId: currentUserId ?? '',
    isCommissioner,

    // Actions
    refreshDraft,
    refreshMyQueue,
    refreshMyRoster,
};

return (
    <DraftContext.Provider value={contextValue} >
        {children}
    </DraftContext.Provider>
)
}