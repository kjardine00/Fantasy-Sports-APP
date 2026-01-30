"use client";

import React, { createContext, useContext } from "react";
import { Draft, DraftPick, DraftQueue, LeagueMember } from "@/lib/types";
import { EnrichedPlayer } from "@/lib/types/player_types";

// Type for queue items with enriched player data
export interface QueueItemWithPlayer extends DraftQueue {
  player: EnrichedPlayer;
}

// Type for roster items with enriched player data
export interface RosterItemWithPlayer extends DraftPick {
  player: EnrichedPlayer;
}

export interface DraftContextType {
    draft: Draft | null;
    myQueue: QueueItemWithPlayer[];
    myRoster: RosterItemWithPlayer[];

    /** Members with up-to-date draft_pick_order when draft is in_progress; avoids stale layout data. */
    membersForDraft: LeagueMember[] | null;

    isLoading: boolean;
    error: string | null;
    isDraftEnded: boolean;

    leagueId: string;
    currentUserId: string;
    isCommissioner: boolean;

    refreshDraft: () => Promise<void>;
    refreshMyQueue: () => Promise<void>;
    refreshMyRoster: () => Promise<void>;
    updateDeadlineOptimistically: (newDeadline: string) => void;
}

export const DraftContext = createContext<DraftContextType | undefined> (undefined);

export const useDraft = () => {
    const context = useContext(DraftContext);
    if (!context) {
        throw new Error('useDraft must be used within a DraftProvider');
    }
    return context;
}