"use client";

import Link from "next/link";
import React from "react";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { ArrowLeftRight, FileText } from "lucide-react";

interface TeamInfoCardProps {
  teamName: string;
  teamLogo: string;
  teamRecord?: string;
  teamManager: string;
  teamRoster?: string;
  leagueShortCode: string;
  leagueName: string;
  /** When true and trade callbacks are provided, show Pending Trades and Propose Trade buttons */
  isOwnTeam?: boolean;
  onPendingTradesClick?: () => void;
  onProposeTradeClick?: () => void;
  incomingPendingCount?: number;
  /** Optional content to render on the right (e.g. Scores wins/losses/draws) */
  rightSlot?: React.ReactNode;
}

const TeamInfoCard = ({
  teamName,
  teamLogo,
  teamManager,
  leagueName,
  leagueShortCode,
  isOwnTeam = false,
  onPendingTradesClick,
  onProposeTradeClick,
  incomingPendingCount = 0,
  rightSlot,
}: TeamInfoCardProps) => {
  const showTradeButtons =
    isOwnTeam && onPendingTradesClick != null && onProposeTradeClick != null;

  return (
    <div className="flex flex-row items-start justify-between gap-2 p-6 bg-base-200/50 rounded-xl w-full">
      <div className="flex flex-row items-start gap-2 min-w-0 flex-1">
        <img
          src={teamLogo ? teamLogo : "/icons/baseball-bat.svg"}
          alt="team-logo"
          className="size-32 shrink-0"
        />

        <div className="team-info px-4 min-w-0 flex-1">
        <h1 className="text-2xl font-bold py-1">
          {teamName ? teamName : "Loading Team Name..."}
        </h1>

        <div className="flex flex-row items-center gap-2">
          <Link
            href={`/league/${leagueShortCode}`}
            className="text-sm text-info font-semibold"
          >
            {leagueName ? leagueName : "Loading League Name..."}
          </Link>
          <span className="text-sm font-semibold">|</span>
          <h4 className="text-sm font-semibold">
            {teamManager ? teamManager : "Loading Team Manager..."}
          </h4>
        </div>

        {showTradeButtons && (
          <div className="flex items-center gap-2 mt-3">
            <ButtonDefault
              variant="secondary"
              size="md"
              onClick={onProposeTradeClick}
            >
              <ArrowLeftRight className="h-5 w-5" />
              Propose Trade
            </ButtonDefault>
            <ButtonDefault
              variant="primary"
              size="md"
              onClick={onPendingTradesClick}
              className="relative"
            >
              <FileText className="h-5 w-5" />
              Pending Trades
              {incomingPendingCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-success border-2 border-base-200"
                  aria-label={`${incomingPendingCount} pending trade offer${incomingPendingCount !== 1 ? "s" : ""}`}
                />
              )}
            </ButtonDefault>
          </div>
        )}
        </div>
      </div>
      {rightSlot != null ? <div className="shrink-0">{rightSlot}</div> : null}
    </div>
  );
};

export default TeamInfoCard;