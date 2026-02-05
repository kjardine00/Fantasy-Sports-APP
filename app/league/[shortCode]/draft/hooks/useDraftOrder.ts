"use client";

import { useMemo, useCallback } from "react";
import { LeagueMember } from "@/lib/types";
import { Draft } from "@/lib/types";

interface CurrentDrafter {
  userId: string;
  teamName: string;
  teamIcon: string;
  pickNumber: number;
}

interface UpcomingPick {
  pickNumber: number;
  teamName: string;
  teamIcon: string;
  round: number;
  userId: string;
}

interface UseDraftOrderReturn {
  sortedMembers: LeagueMember[];
  currentDrafter: CurrentDrafter | null;
  upcomingPicks: UpcomingPick[];
  currentRound: number;
  totalRounds: number;
  getUserIdforPickNumber: (pickNumber: number, members: LeagueMember[]) => string | null;
}

/**
 * Hook to calculate draft order and related information for snake drafts.
 * 
 * Calculates:
 * - Sorted members by draft pick order
 * - Current drafter information
 * - Upcoming picks (next 10)
 * - Round information
 * - Snake draft pick number to user ID mapping
 */
export function useDraftOrder(
  draft: Draft | null,
  allMembers: LeagueMember[] | undefined
): UseDraftOrderReturn {
  /**
   * Calculate which user should pick at a given pick number (snake draft logic)
   * 
   * Snake Draft Rules:
   * - Odd rounds: Normal order (position 0 = first team)
   * - Even rounds: Reverse order (position 0 = last team)
   */
  const getUserIdforPickNumber = useCallback((
    pickNumber: number,
    members: LeagueMember[]
  ): string | null => {
    if (members.length === 0) return null;

    const teamCount = members.length;
    const round = Math.ceil(pickNumber / teamCount);
    // Calculate 0-based position in round (0 to teamCount-1)
    const positionInRound = (pickNumber - 1) % teamCount;

    let pickIndex: number;

    // Snake draft: even rounds reverse order, odd rounds normal order
    if (round % 2 === 0) {
      // Even rounds: reverse order (last team first, first team last)
      // positionInRound 0 -> last team (index teamCount-1)
      // positionInRound 1 -> second-to-last team (index teamCount-2)
      // etc.
      pickIndex = teamCount - 1 - positionInRound;
    } else {
      // Odd rounds: normal order (first team first, last team last)
      // positionInRound 0 -> first team (index 0)
      // positionInRound 1 -> second team (index 1)
      // etc.
      pickIndex = positionInRound;
    }

    return members[pickIndex]?.user_id || null;
  }, []);

  // Sort league members by their draft pick order (set when draft starts).
  // If all draft_pick_order are null (e.g. stale layout data), sort is unstable and order can be wrong.
  const sortedMembers = useMemo(() => {
    if (!allMembers || allMembers.length === 0) return [];
    return [...allMembers].sort((a, b) => {
      const orderA = a.draft_pick_order ?? 999;
      const orderB = b.draft_pick_order ?? 999;
      return orderA - orderB;
    });
  }, [allMembers]);

  // Find and format the current drafter's information
  const currentDrafter = useMemo(() => {
    if (
      !draft?.current_user_id ||
      !sortedMembers ||
      sortedMembers.length === 0
    ) {
      return null;
    }
    const member = sortedMembers.find(
      (m) => m.user_id === draft.current_user_id
    );

    if (!member) {
      return null;
    }

    return {
      userId: member.user_id,
      teamName: member.team_name ?? "Team Name",
      teamIcon: member.team_icon || "",
      pickNumber: draft.current_pick ?? 0,
    };
  }, [draft?.current_user_id, draft?.current_pick, sortedMembers]);

  // Calculate the next 10 upcoming picks with team information
  const upcomingPicks = useMemo(() => {
    if (!draft || !sortedMembers || sortedMembers.length === 0) return [];
    if (draft.current_pick === null) return [];

    const teamCount = sortedMembers.length;
    const picks: UpcomingPick[] = [];

    for (let i = 1; i <= 10; i++) {
      const pickNumber = draft.current_pick + i;

      const maxPick = draft.total_rounds * teamCount;
      if (pickNumber > maxPick) break;

      const userId = getUserIdforPickNumber(
        pickNumber,
        sortedMembers
      );

      if (!userId) continue;

      const member = sortedMembers.find((m) => m.user_id === userId);

      if (member) {
        picks.push({
          pickNumber,
          teamName: member.team_name ?? "Team Name",
          teamIcon: member.team_icon || "",
          round: Math.ceil(pickNumber / teamCount),
          userId: member.user_id,
        });
      }
    }
    return picks;
  }, [draft, sortedMembers, getUserIdforPickNumber]);

  const currentRound = draft?.current_round ?? 0;
  const totalRounds = draft?.total_rounds ?? 0;

  return {
    sortedMembers,
    currentDrafter,
    upcomingPicks,
    currentRound,
    totalRounds,
    getUserIdforPickNumber,
  };
}
