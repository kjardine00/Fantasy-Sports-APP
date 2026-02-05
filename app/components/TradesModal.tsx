"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import ButtonDefault from "./Default/ButtonDefault";
import { ArrowLeftRight, X } from "lucide-react";
import { getRealTeamIcon } from "@/lib/constants/real-team-assets";
import PlayerIcon from "./ProposeTradeModal/PlayerIcon";
import {
  acceptTradeAction,
  denyTradeAction,
  retractTradeAction,
} from "@/lib/server_actions/trade_actions";

export interface PendingTradePlayer {
  player_name: string;
  player_team: string;
}

export interface PendingTradeRow {
  tradeId: string;
  ourPlayer: PendingTradePlayer;
  theirPlayer: PendingTradePlayer;
  otherTeamName: string;
  /** True when the current user proposed this trade (from_user_id). Shows "Retract offer" instead of Deny/Accept. */
  proposedByMe?: boolean;
  /** League member team_icon URL for "our" slot background */
  ourTeamIconUrl?: string | null;
  /** League member team_icon URL for "their" slot background */
  theirTeamIconUrl?: string | null;
}

export interface TradesModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Pending trades to show; when omitted, mock data is used */
  pendingTrades?: PendingTradeRow[];
  /** Called after a trade is successfully denied (e.g. to refetch pending trades) */
  onTradeDenied?: () => void;
  /** Called after a trade is successfully retracted (e.g. to refetch pending trades) */
  onTradeRetracted?: () => void;
  /** Called after a trade is successfully accepted (e.g. to refetch pending trades) */
  onTradeAccepted?: () => void;
}

/** Read-only player slot with ProposeTradeModal-style background (league team icon) and IRL team icon in corner. */
function PlayerSlotCell({
  player,
  teamIconUrl,
  className = "",
}: {
  player: PendingTradePlayer;
  teamIconUrl?: string | null;
  className?: string;
}) {
  const irlTeamIconUrl = getRealTeamIcon(player.player_team);
  const showTeamIconBg = !!teamIconUrl;

  return (
    <div
      className={`relative rounded-xl border border-base-300 bg-base-200/40 p-3 w-[180px] h-[100px] flex items-center justify-center overflow-hidden shrink-0 ${className}`}
    >
      {showTeamIconBg && (
        <div
          className="absolute inset-0 pointer-events-none rounded-xl bg-no-repeat bg-center"
          style={{
            backgroundImage: `url("${encodeURI(teamIconUrl!)}")`,
            backgroundSize: "55%",
            opacity: 0.5,
            maskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
            WebkitMaskImage:
              "linear-gradient(45deg, transparent 0%, transparent 22%, black 36%, black 50%, transparent 64%)",
          }}
          aria-hidden
        />
      )}
      {showTeamIconBg && (
        <div
          className="absolute inset-0 pointer-events-none rounded-xl bg-base-100/55"
          aria-hidden
        />
      )}
      <div className="relative z-10 flex items-center justify-center">
        <PlayerIcon name={player.player_name} size={56} />
      </div>
      {irlTeamIconUrl && (
        <div className="absolute bottom-1 right-1 w-10 h-10 shrink-0 overflow-hidden rounded z-10">
          <Image
            src={irlTeamIconUrl}
            alt={`${player.player_team} icon`}
            width={40}
            height={40}
            className="h-full w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}

/** Mock pending trades for development / empty state. */
const MOCK_PENDING_TRADES: PendingTradeRow[] = [
  {
    tradeId: "mock-trade-1",
    ourPlayer: { player_name: "Monty", player_team: "Andy's Fandys" },
    theirPlayer: { player_name: "Magikoopa(B)", player_team: "DGR Dingers" },
    otherTeamName: "Rival Squad",
    proposedByMe: true,
    ourTeamIconUrl: null,
    theirTeamIconUrl: null,
  },
  {
    tradeId: "mock-trade-2",
    ourPlayer: { player_name: "Birdo", player_team: "Lightorious Swingers" },
    theirPlayer: { player_name: "Bro(H)", player_team: "Moarf23 Lobsters" },
    otherTeamName: "Pitch Please",
    proposedByMe: false,
    ourTeamIconUrl: null,
    theirTeamIconUrl: null,
  },
];

const TradesModal = ({
  isOpen,
  onClose,
  pendingTrades,
  onTradeDenied,
  onTradeRetracted,
  onTradeAccepted,
}: TradesModalProps) => {
  const [confirmingTradeId, setConfirmingTradeId] = useState<string | null>(null);
  const [denyingTradeId, setDenyingTradeId] = useState<string | null>(null);
  const [retractingTradeId, setRetractingTradeId] = useState<string | null>(null);
  const [acceptingTradeId, setAcceptingTradeId] = useState<string | null>(null);
  const trades = pendingTrades ?? MOCK_PENDING_TRADES;

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmingTradeId(null);
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  const handleDeny = async (tradeId: string) => {
    setConfirmingTradeId(null);
    setDenyingTradeId(tradeId);
    const result = await denyTradeAction(tradeId);
    setDenyingTradeId(null);
    if (result.error) {
      console.error("Failed to deny trade:", result.error);
      return;
    }
    onTradeDenied?.();
  };

  const handleRetract = async (tradeId: string) => {
    setConfirmingTradeId(null);
    setRetractingTradeId(tradeId);
    const result = await retractTradeAction(tradeId);
    setRetractingTradeId(null);
    if (result.error) {
      console.error("Failed to retract trade:", result.error);
      return;
    }
    onTradeRetracted?.();
  };

  const handleAcceptClick = async (tradeId: string) => {
    if (confirmingTradeId === tradeId) {
      setConfirmingTradeId(null);
      setAcceptingTradeId(tradeId);
      const result = await acceptTradeAction(tradeId);
      setAcceptingTradeId(null);
      if (result.error) {
        console.error("Failed to accept trade:", result.error);
        return;
      }
      onTradeAccepted?.();
      return;
    }
    setConfirmingTradeId(tradeId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={() => {
          setConfirmingTradeId(null);
          onClose();
        }}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-base-100 shadow-xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-base-300 shrink-0">
          <h2 className="card-title text-2xl mb-0">Pending Trades</h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-base-300 shrink-0">
          <div className="alert alert-neutral">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="stroke-current shrink-0 w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="font-bold">Trade Effective Date</h3>
              <div className="text-xs">
                Accepted trades take effect on the following week&apos;s roster.
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          {trades.length === 0 ? (
            <p className="text-base-content/70 text-center py-8">No pending trades.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {trades.map((trade) => {
                const isConfirming = confirmingTradeId === trade.tradeId;
                return (
                  <div
                    key={trade.tradeId}
                    className="flex flex-wrap items-center gap-3 py-3 border-b border-base-300 last:border-b-0"
                  >
                    <PlayerSlotCell
                      player={trade.ourPlayer}
                      teamIconUrl={trade.ourTeamIconUrl}
                    />
                    <div className="h-[100px] flex items-center justify-center w-12 shrink-0">
                      <ArrowLeftRight className="size-6 opacity-60" aria-hidden />
                    </div>
                    <PlayerSlotCell
                      player={trade.theirPlayer}
                      teamIconUrl={trade.theirTeamIconUrl}
                    />
                    <span className="font-medium min-w-0">{trade.otherTeamName}</span>
                    <div className="flex items-center gap-2 ml-auto shrink-0">
                      {trade.proposedByMe ? (
                        <ButtonDefault
                          variant="outline-secondary"
                          size="md"
                          onClick={() => handleRetract(trade.tradeId)}
                          disabled={retractingTradeId === trade.tradeId}
                        >
                          {retractingTradeId === trade.tradeId
                            ? "Retracting…"
                            : "Retract offer"}
                        </ButtonDefault>
                      ) : (
                        <>
                          <ButtonDefault
                            variant="outline-secondary"
                            size="md"
                            onClick={() => handleDeny(trade.tradeId)}
                            disabled={denyingTradeId === trade.tradeId}
                          >
                            {denyingTradeId === trade.tradeId ? "Denying…" : "Deny"}
                          </ButtonDefault>
                          <ButtonDefault
                            variant={isConfirming ? "success" : "primary"}
                            size="md"
                            onClick={() => handleAcceptClick(trade.tradeId)}
                            disabled={acceptingTradeId === trade.tradeId}
                            className={
                              isConfirming
                                ? "animate-pulse ring-2 ring-success/50"
                                : ""
                            }
                          >
                            {acceptingTradeId === trade.tradeId
                              ? "Accepting…"
                              : isConfirming
                                ? "Confirm?"
                                : "Accept"}
                          </ButtonDefault>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradesModal;
