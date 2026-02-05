"use client";

import React, { useState } from "react";
import RosterCard from "@/app/league/components/RosterCard";
import ProposeTradeModal, {
  type TradeTeamOption,
} from "@/app/components/ProposeTradeModal/ProposeTradeModal";
import type { TradeRosterPlayerRow } from "@/app/components/ProposeTradeModal/mockTradePlayers";
import { LeagueMember } from "@/lib/types";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";

interface RostersPageContentProps {
  leagueId: string;
  weekNumber: number;
  currentUserId: string;
  leagueShortCode: string;
  /** Current user's roster for the trade modal (enriched, trade row shape) */
  yourRosterForTrade: TradeRosterPlayerRow[];
  /** Other teams for the trade modal dropdown (excludes current user) */
  otherTeams: TradeTeamOption[];
  /** Current user's league member team_icon for "You are offering" slot background */
  yourTeamIcon?: string | null;
  sortedMembers: LeagueMember[];
  /** Rosters keyed by user_id (serializable for server→client) */
  rostersByUserId: Record<string, RosterDisplayPlayer[]>;
  /** W-L-D records keyed by user_id (from matchups) */
  recordsByUserId: Record<string, { wins: number; losses: number; draws: number }>;
}

const RostersPageContent = ({
  leagueId,
  weekNumber,
  currentUserId,
  leagueShortCode,
  yourRosterForTrade,
  otherTeams,
  yourTeamIcon,
  sortedMembers,
  rostersByUserId,
  recordsByUserId,
}: RostersPageContentProps) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | undefined>();

  const handleProposeTrade = (memberId: string) => {
    setSelectedMemberId(memberId);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedMemberId(undefined);
  };

  return (
    <>
      <div className="flex flex-wrap gap-4 px-6 pb-6 mt-4">
        {sortedMembers.map((member) => {
          const roster = rostersByUserId[member.user_id!] || [];
          const rec = member.user_id ? recordsByUserId[member.user_id] : undefined;
          const record =
            rec != null
              ? `${rec.wins}-${rec.losses}${rec.draws > 0 ? `-${rec.draws}` : ""}`
              : undefined;
          return (
            <div
              key={member.user_id}
              className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]"
            >
              <RosterCard
                member={member}
                roster={roster}
                currentUserId={currentUserId}
                leagueShortCode={leagueShortCode}
                record={record}
                onProposeTrade={handleProposeTrade}
              />
            </div>
          );
        })}
      </div>

      <ProposeTradeModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        leagueId={leagueId}
        weekNumber={weekNumber}
        yourRoster={yourRosterForTrade}
        otherTeams={otherTeams}
        yourTeamIcon={yourTeamIcon ?? null}
        initialSelectedTeamId={selectedMemberId}
      />
    </>
  );
};

export default RostersPageContent;
