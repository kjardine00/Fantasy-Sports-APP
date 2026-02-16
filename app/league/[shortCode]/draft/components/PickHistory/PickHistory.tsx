"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react'
import PickCard from './PickCard'
import { useDraft } from '../../context/DraftContext'
import { useLeague } from '../../../LeagueContext'
import { useDraftChannel } from '../../hooks/useDraftChannel'
import { getDraftPicksAction } from '@/lib/server_actions/draft_actions'
import { EnrichedPlayer } from '@/lib/types/player_types'

type PickWithPlayer = {
  id: string;
  user_id: string;
  round: number;
  pick_number: number;
  player: EnrichedPlayer | null;
};

const PickHistory = () => {
  const { draft } = useDraft();
  const { allMembers } = useLeague();
  const [picks, setPicks] = useState<PickWithPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoadedRef = useRef(false);

  const fetchPicks = useCallback(async () => {
    if (!draft?.id) {
      setPicks([]);
      setIsLoading(false);
      return;
    }

    try {
      // Only show loading on initial fetch
      if (!hasLoadedRef.current) {
        setIsLoading(true);
      }
      
      const result = await getDraftPicksAction(draft.id);
      
      if (result.data) {
        // Sort by pick_number descending (newest first) so newest appear at top
        const sortedPicks = [...result.data].sort((a, b) => {
          const aPick = a.pick_number ?? 0;
          const bPick = b.pick_number ?? 0;
          return bPick - aPick;
        });
        setPicks(sortedPicks);
        hasLoadedRef.current = true;
      } else {
        setPicks([]);
      }
    } catch (error) {
      console.error("❌ Failed to fetch draft picks:", error);
      setPicks([]);
    } finally {
      setIsLoading(false);
    }
  }, [draft?.id]);

  // Reset loading state when draft changes
  useEffect(() => {
    hasLoadedRef.current = false;
    setIsLoading(true);
  }, [draft?.id]);

  // Initial fetch
  useEffect(() => {
    fetchPicks();
  }, [fetchPicks]);

  // Subscribe to pick changes via useDraftChannel
  useDraftChannel(undefined, fetchPicks);

  // Create a map of user_id to team_name
  const teamNameMap = new Map<string, string>();
  allMembers?.forEach((member) => {
    if (member.user_id && member.team_name) {
      teamNameMap.set(member.user_id, member.team_name);
    }
  });

  return (
    <div className="flex flex-col h-full">
        <div className="text-lg font-bold shrink-0">Picks</div>
        <div className="divider w-full my-2 mx-0 shrink-0"></div>

        <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0">
            {isLoading ? (
              <div className="text-center text-sm opacity-50">Loading picks...</div>
            ) : picks.length === 0 ? (
              <div className="text-center text-sm opacity-50">No picks yet</div>
            ) : (
              picks.map((pick) => {
                const teamName = teamNameMap.get(pick.user_id) || "Unknown Team";
                const characterName = pick.player?.name ?? "Unknown Player";
                const displayName =
                  pick.player?.nickname?.trim() || characterName;

                return (
                  <PickCard
                    key={pick.id}
                    name={characterName}
                    displayName={displayName}
                    draftedBy={teamName}
                    round={pick.round ?? 0}
                    pick={pick.pick_number ?? 0}
                  />
                );
              })
            )}
        </div>
    </div>
  );
};

export default PickHistory;