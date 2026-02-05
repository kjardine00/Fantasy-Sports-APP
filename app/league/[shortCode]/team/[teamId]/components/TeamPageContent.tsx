"use client";

import React, { useState, useEffect, useMemo } from "react";
import RosterCard from "./RosterCard/RosterCard";
import TeamInfoCard from "./TeamInfoCard";
import WinsLossesDraws from "@/app/league/components/WinsLossesDraws";
import { getPendingTradesEnrichedForUserAction } from "@/lib/server_actions/trade_actions";
import type { PendingTradeRow } from "@/app/components/TradesModal";
import type { EnrichedRosterPlayer } from "@/lib/types/player_types";

interface TeamPageContentProps {
  leagueId: string;
  shortCode: string;
  leagueName: string;
  weekNumber: number;
  roster: EnrichedRosterPlayer[];
  userId: string;
  isOwnTeam: boolean;
  teamName: string;
  teamLogo: string;
  teamManager: string;
  otherTeamName?: string;
  otherTeamId?: string;
  wins?: number;
  losses?: number;
  draws?: number;
  children?: React.ReactNode;
}

export default function TeamPageContent({
  leagueId,
  shortCode,
  leagueName,
  weekNumber,
  roster,
  userId,
  isOwnTeam,
  teamName,
  teamLogo,
  teamManager,
  otherTeamName,
  otherTeamId,
  wins = 0,
  losses = 0,
  draws = 0,
  children,
}: TeamPageContentProps) {
  const [tradesModalOpen, setTradesModalOpen] = useState(false);
  const [proposeTradeOpen, setProposeTradeOpen] = useState(false);
  const [pendingTradesList, setPendingTradesList] = useState<PendingTradeRow[]>([]);

  useEffect(() => {
    if (!isOwnTeam || !leagueId) return;
    getPendingTradesEnrichedForUserAction(leagueId)
      .then((result) => {
        if (result.data) setPendingTradesList(result.data);
      })
      .catch(() => {});
  }, [leagueId, isOwnTeam]);

  const incomingPendingCount = useMemo(
    () => pendingTradesList.filter((t) => !t.proposedByMe).length,
    [pendingTradesList]
  );

  const handleCloseTradesModal = () => {
    setTradesModalOpen(false);
    if (isOwnTeam && leagueId) {
      getPendingTradesEnrichedForUserAction(leagueId).then((result) => {
        if (result.data) setPendingTradesList(result.data);
      });
    }
  };

  return (
    <>
      <div className="px-6 py-6">
        <TeamInfoCard
          teamName={teamName}
          teamLogo={teamLogo}
          teamManager={teamManager}
          leagueShortCode={shortCode}
          leagueName={leagueName}
          isOwnTeam={isOwnTeam}
          onPendingTradesClick={() => setTradesModalOpen(true)}
          onProposeTradeClick={() => setProposeTradeOpen(true)}
          incomingPendingCount={incomingPendingCount}
          rightSlot={<WinsLossesDraws wins={wins} losses={losses} draws={draws} />}
        />
      </div>
      <div className="flex flex-col gap-4 px-6 pb-6">
        <RosterCard
          week={weekNumber}
          roster={roster}
          leagueId={leagueId}
          userId={userId}
          isOwnTeam={isOwnTeam}
          otherTeamName={otherTeamName}
          otherTeamId={otherTeamId}
          tradesModalOpen={tradesModalOpen}
          setTradesModalOpen={setTradesModalOpen}
          proposeTradeOpen={proposeTradeOpen}
          setProposeTradeOpen={setProposeTradeOpen}
          pendingTradesList={pendingTradesList}
          setPendingTradesList={setPendingTradesList}
          onCloseTradesModal={handleCloseTradesModal}
        />
        {children}
      </div>
    </>
  );
}
