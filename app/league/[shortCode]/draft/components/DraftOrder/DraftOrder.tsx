"use client";

import { useMemo, useCallback, useEffect } from "react";
import DraftOrderTimer from "./DraftOrderTimer";
import RoundNumber from "./RoundNumber";
import CurrentDrafter from "./CurrentDrafter";
import UpcomingPicks from "./UpcomingPicks";
import { useDraft } from "../../context/DraftContext";
import { useLeague } from "../../../LeagueContext";
import { LeagueMember } from "@/lib/types";
import { timeOutAction } from "@/lib/server_actions/draft_actions";

const DraftOrder = () => {
  const { draft, isLoading, error } = useDraft();
  const { allMembers } = useLeague();

  function getUserIdforPickNumber(
    pickNumber: number,
    draftOrderType: "snake" | "auction",
    members: LeagueMember[]
  ): string | null {
    if (members.length === 0) return null;

    const teamCount = members.length;
    const round = Math.ceil(pickNumber / teamCount);
    // Calculate 0-based position in round (0 to teamCount-1)
    const positionInRound = (pickNumber - 1) % teamCount;

    let pickIndex: number;

    if (draftOrderType === "snake" && round % 2 === 0) {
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
  }

  const sortedMembers = useMemo(() => {
    if (!allMembers || allMembers.length === 0) return [];
    return [...allMembers].sort((a, b) => {
      const orderA = a.draft_pick_order ?? 999;
      const orderB = b.draft_pick_order ?? 999;
      return orderA - orderB;
    });
  }, [allMembers]);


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

  const upcomingPicks = useMemo(() => {
    if (!draft || !sortedMembers || sortedMembers.length === 0) return [];
    if (draft.current_pick === null) return [];
    if (!draft.draft_order_type) return [];

    const teamCount = sortedMembers.length;
    const picks: Array<{
      pickNumber: number;
      teamName: string;
      teamIcon: string;
      round: number;
      autoPick: boolean;
    }> = [];

    for (let i = 1; i <= 10; i++) {
      const pickNumber = draft.current_pick + i;

      const maxPick = draft.total_rounds * teamCount;
      if (pickNumber > maxPick) break;

      const userId = getUserIdforPickNumber(
        pickNumber,
        draft.draft_order_type as "snake" | "auction",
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
          autoPick: false,
        });
      }
    }
    return picks;
  }, [draft, sortedMembers]);

  const currentRound = draft?.current_round ?? 0;
  const totalRounds = draft?.total_rounds ?? 0;

  // Move useCallback before early returns to maintain hook order
  const timeOut = useCallback(async () => {
    if (draft?.id && currentDrafter?.userId) {
      await timeOutAction(draft.id, currentDrafter.userId);
    }
  }, [draft?.id, currentDrafter?.userId]);

  const isStillLoading =
    isLoading || !draft || !sortedMembers || sortedMembers.length === 0;

  // Log loading state for debugging
  useEffect(() => {
    const computedIsStillLoading = isLoading || !draft || !sortedMembers || sortedMembers.length === 0;
    console.log("[DraftOrder] Render check", {
      isLoading,
      hasDraft: !!draft,
      draftId: draft?.id,
      draftIsActive: draft?.status === "in_progress",
      allMembersCount: allMembers?.length ?? 0,
      sortedMembersCount: sortedMembers?.length ?? 0,
      hasCurrentDrafter: !!currentDrafter,
      currentUserId: draft?.current_user_id,
      isStillLoading: computedIsStillLoading,
    });
  }, [isLoading, draft, allMembers, sortedMembers, currentDrafter]);

  if (isStillLoading) {
    const reason = !draft ? "no draft" : !sortedMembers || sortedMembers.length === 0 ? "no members" : isLoading ? "isLoading=true" : "unknown";
    console.log("[DraftOrder] Showing loading state", { reason });
    return <div>Loading draft order...</div>;
  }

  if (error) {
    console.error("[DraftOrder] Error state", { error });
    return <div>Error: {error}</div>;
  }

  // Only show "No Active Drafter" if we have draft data AND draft is active BUT no current drafter
  // This prevents showing the message while data is still loading
  if (!currentDrafter && draft && draft.status === "in_progress") {
    console.warn("[DraftOrder] No active drafter but draft is active", {
      draftId: draft.id,
      current_user_id: draft.current_user_id,
      sortedMembersCount: sortedMembers.length,
    });
    return <div>No Active Drafter</div>;
  }

  // If draft exists but isn't active yet, show loading
  if (draft && draft.status !== "in_progress") {
    console.log("[DraftOrder] Draft exists but not active yet");
    return <div>Loading draft order...</div>;
  }

  return (
    <div className="navbar bg-base-300 text-primary-content flex flex-row justify-start items-center min-h-16 py-2">
      <div className="flex flex-col items-center p-2 mx-2 text-2xl">
        <RoundNumber roundNumber={currentRound} totalRounds={totalRounds} />
        {/** TODO: Add Timeout function when the time is up a player is automatically picked */}
        <DraftOrderTimer pickDeadline={draft?.pick_deadline || null} timeOut={timeOut} />
      </div>

      <CurrentDrafter
        drafterTeamIcon={currentDrafter?.teamIcon}
        drafterTeamName={currentDrafter?.teamName}
        pickNumber={currentDrafter?.pickNumber}
      />

      <UpcomingPicks upcomingTeams={upcomingPicks} />
    </div>
  );
};

export default DraftOrder;
