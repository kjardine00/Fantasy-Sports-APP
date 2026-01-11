"use client";

import React, { useState, useEffect, useCallback } from 'react'
import PickCard from './PickCard'
import { useDraft } from '../../context/DraftContext'
import { useLeague } from '../../../LeagueContext'
import { useDraftChannel } from '../../hooks/useDraftChannel'
import { getDraftPicksAction } from '@/lib/server_actions/draft_actions'

type PickWithPlayer = {
  id: string;
  user_id: string;
  round: number;
  pick_number: number;
  player: {
    id: string;
    name: string;
  };
};

const PickHistory = () => {
  const { draft } = useDraft();
  const { allMembers } = useLeague();
  const [picks, setPicks] = useState<PickWithPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPicks = useCallback(async () => {
    if (!draft?.id) {
      setPicks([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const result = await getDraftPicksAction(draft.id);
      
      if (result.data) {
        // Sort by pick_number descending (newest first) so newest appear at top
        const sortedPicks = [...result.data].sort((a, b) => b.pick_number - a.pick_number);
        setPicks(sortedPicks as PickWithPlayer[]);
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

  // Initial fetch
  useEffect(() => {
    fetchPicks();
  }, [fetchPicks]);

  // Subscribe to pick changes via useDraftChannel
  useDraftChannel(undefined, undefined, fetchPicks);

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
                const playerName = pick.player?.name;
                
                if (!playerName) {
                  return null;
                }

                return (
                  <PickCard
                    key={pick.id}
                    name={playerName}
                    draftedBy={teamName}
                    round={pick.round}
                    pick={pick.pick_number}
                  />
                );
              })
            )}
        </div>
    </div>
  );
};

export default PickHistory;