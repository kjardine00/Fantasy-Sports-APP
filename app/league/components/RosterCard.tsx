"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { LeagueMember } from "@/lib/database/type-aliases";
import { RosterDisplayPlayer } from "@/lib/types/roster_display_types";
import Image from "next/image";
import RosterTable from "@/app/league/[shortCode]/rosters/RosterTable";
import WinsLossesDraws from "@/app/league/components/WinsLossesDraws";

/** Parse "W-L-D" or "W-L" record string to { wins, losses, draws }. */
function parseRecord(record: string): { wins: number; losses: number; draws: number } {
  const parts = record.trim().split("-").map((p) => parseInt(p, 10));
  const wins = Number.isNaN(parts[0]) ? 0 : parts[0];
  const losses = Number.isNaN(parts[1]) ? 0 : parts[1];
  const draws = Number.isNaN(parts[2]) ? 0 : parts[2] ?? 0;
  return { wins, losses, draws };
}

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
  const { wins, losses, draws } = record ? parseRecord(record) : { wins: 0, losses: 0, draws: 0 };

  return (
    <div className="card bg-base-200 card-xl shadow-lg h-full flex flex-col flex-1">
      <div className="card-body p-6 flex flex-col flex-1">
        {/* Header Section */}
        <div className="pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-1 h-10 bg-accent rounded-full shrink-0"></div>
            <div className="w-12 h-12 bg-base-200 flex items-center justify-center shrink-0">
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
            <h2 className="card-title text-lg min-w-0">{teamName}</h2>
            <WinsLossesDraws wins={wins} losses={losses} draws={draws} compact />
          </div>
          {/* Blue separator line */}
          <div
            className="h-0.5 mt-4 rounded-full"
            style={{ backgroundColor: "var(--color-info)" }}
          />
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
          {!isOwnTeam && onProposeTrade && (
            <ButtonDefault
              variant="outline-secondary"
              size="md"
              onClick={() => onProposeTrade(member.id)}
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
