"use client";

import { useCallback, useEffect } from "react";
import DraftOrderTimer from "./DraftOrderTimer";
import RoundNumber from "./RoundNumber";
import CurrentDrafter from "./CurrentDrafter";
import UpcomingPicks from "./UpcomingPicks";
import { useDraft } from "../../context/DraftContext";
import { useLeague } from "../../../LeagueContext";
import { useDraftOrder } from "../../hooks/useDraftOrder";
import { timeOutAction } from "@/lib/server_actions/draft_actions";

interface DraftOrderProps {
  debugTimerOff?: boolean;
}

const DraftOrder = ({ debugTimerOff = false }: DraftOrderProps) => {
  const { draft, isLoading, error } = useDraft();
  const { allMembers } = useLeague();

  const {
    sortedMembers,
    currentDrafter,
    upcomingPicks,
    currentRound,
    totalRounds,
  } = useDraftOrder(draft, allMembers);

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
        <DraftOrderTimer 
          pickDeadline={draft?.pick_deadline || null} 
          timeOut={timeOut} 
          debugTimerOff={debugTimerOff}
        />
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
