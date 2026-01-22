"use client";

import { useCallback } from "react";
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
  const { draft, isLoading, error, currentUserId } = useDraft();
  const { allMembers } = useLeague();

  const {
    sortedMembers,
    currentDrafter,
    upcomingPicks,
    currentRound,
    totalRounds,
  } = useDraftOrder(draft, allMembers);

  const { refreshDraft, updateDeadlineOptimistically } = useDraft();

  const timeOut = useCallback(async () => {
    if (draft?.id && currentDrafter?.userId) {
      const result = await timeOutAction(draft.id, currentDrafter.userId);
      
      if (result?.data?.next_deadline) {
        updateDeadlineOptimistically(result.data.next_deadline);
      }
      
      refreshDraft();
    }
  }, [draft?.id, currentDrafter?.userId, refreshDraft, updateDeadlineOptimistically]);

  const isStillLoading =
    isLoading || !draft || !sortedMembers || sortedMembers.length === 0;

  if (isStillLoading) {
    return <div>Loading draft order...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!currentDrafter && draft && draft.status === "in_progress") {
    return <div>No Active Drafter</div>;
  }

  if (draft && draft.status !== "in_progress") {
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
          draftId={draft?.id}
        />
      </div>

      <CurrentDrafter
        drafterTeamIcon={currentDrafter?.teamIcon}
        drafterTeamName={currentDrafter?.teamName}
        pickNumber={currentDrafter?.pickNumber}
        isCurrentUser={currentDrafter?.userId === currentUserId}
      />

      <UpcomingPicks upcomingTeams={upcomingPicks} />
    </div>
  );
};

export default DraftOrder;
