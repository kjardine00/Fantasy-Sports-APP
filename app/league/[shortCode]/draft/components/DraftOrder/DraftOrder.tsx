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
  const { draft, isLoading, error, currentUserId, membersForDraft } = useDraft();
  const { allMembers } = useLeague();

  // Use members with up-to-date draft_pick_order when draft is in_progress to avoid desync
  // (layout-only allMembers can be stale if the user had the page open before draft start)
  const membersForOrder = membersForDraft ?? allMembers;

  const {
    sortedMembers,
    currentDrafter,
    upcomingPicks,
    currentRound,
    totalRounds,
  } = useDraftOrder(draft, membersForOrder);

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

  // When draft is completed, show the last pick information
  if (draft && draft.status === "completed") {
    // Get the last pick information - use the last current_pick before completion
    const lastPickNumber = draft.current_pick ?? 0;
    const lastDrafter = sortedMembers.find(
      (m) => m.user_id === draft.current_user_id
    );

    return (
      <div className="navbar bg-base-300 text-primary-content flex flex-row justify-start items-center min-h-16 py-2">
        <div className="flex flex-col items-center p-2 mx-2 text-2xl">
          <RoundNumber roundNumber={totalRounds} totalRounds={totalRounds} />
          <div className="text-sm">Draft Complete</div>
        </div>

        {lastDrafter && (
          <CurrentDrafter
            drafterTeamIcon={lastDrafter.team_icon || ""}
            drafterTeamName={lastDrafter.team_name ?? "Team Name"}
            pickNumber={lastPickNumber}
            isCurrentUser={lastDrafter.user_id === currentUserId}
          />
        )}

        <div className="text-sm opacity-75">All picks have been made</div>
      </div>
    );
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

      <UpcomingPicks upcomingTeams={upcomingPicks} currentUserId={currentUserId} />
    </div>
  );
};

export default DraftOrder;
