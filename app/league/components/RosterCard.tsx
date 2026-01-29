"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { LeagueMember } from "@/lib/database/type-aliases";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import Image from "next/image";
import RosterTable from "@/app/league/[shortCode]/rosters/RosterTable";

interface RosterCardProps {
  member: LeagueMember;
  roster: RosterDisplayPlayer[];
  currentUserId: string;
  leagueShortCode?: string; // Optional shortCode for team page links
  record?: string; // Optional record string in format "W-L-D" or "W-L"
  /** When provided, "Propose Trade" button opens the trade modal with this team preselected */
  onProposeTrade?: (memberId: string) => void;
}

const RosterCard: React.FC<RosterCardProps> = ({
  member,
  roster,
  currentUserId,
  leagueShortCode,
  record,
  onProposeTrade,
}) => {
  const teamName = member.team_name || "Team Name";
  const teamIcon = member.team_icon;
  const isOwnTeam = member.user_id === currentUserId;
  const displayRecord = record || "0-0-0";

  return (
    <div className="card bg-base-200 card-xl shadow-lg h-full flex flex-col flex-1">
      <div className="card-body p-6 flex flex-col flex-1">
        {/* Header Section */}
        <div className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-1 h-10 bg-linear-to-b from-primary to-secondary rounded-full"></div>
            <div className="w-12 h-12 bg-base-200 flex items-center justify-center">
              {teamIcon ? (
                <Image
                  src={teamIcon}
                  alt={teamName}
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Plus className="h-5 w-5" />
              )}
            </div>
            <div className="flex items-center gap-2">
              <h2 className="card-title text-lg">{teamName}</h2>
              <span className="text-base font-normal">({displayRecord})</span>
            </div>
          </div>
          {/* Blue separator line */}
          <div className="h-0.5 bg-primary mt-4 rounded-full"></div>
        </div>

        {/* Roster Table Section */}
        <div className="py-2 flex-1 overflow-auto">
          <RosterTable roster={roster} />
        </div>

        {/* Footer Section with Buttons */}
        <div className="card-actions justify-center pt-4">
          <Link href={leagueShortCode ? `/league/${leagueShortCode}/team/${member.id}` : `#`}>
            <ButtonDefault variant="primary" size="md">
              View Team
            </ButtonDefault>
          </Link>
          {!isOwnTeam && (
            <ButtonDefault
              variant="outline-secondary"
              size="md"
              onClick={() => onProposeTrade?.(member.id)}
            >
              Propose Trade
            </ButtonDefault>
          )}
        </div>
      </div>
    </div>
  );
};

export default RosterCard;
