"use client";

import React, { useEffect, useMemo, useState } from "react";
import ButtonDefault from "../Default/ButtonDefault";
import { X } from "lucide-react";
import Image from "next/image";
import { getPlayerIcon } from "@/lib/constants/assets";
import {
  mockTheirPlayers,
  mockYourPlayers,
  TradeRosterPlayerRow,
} from "./mockTradePlayers";

export interface ProposeTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Optional: team name of the other party (for display) */
  otherTeamName?: string;
  /** Optional: called when user submits the proposal (UI only for now) */
  onSubmit?: () => void | Promise<void>;
}

const ProposeTradeModal = ({
  isOpen,
  onClose,
  otherTeamName = "Other Team",
  onSubmit,
}: ProposeTradeModalProps) => {
  const [selectedYourId, setSelectedYourId] = useState<string | null>(null);
  const [selectedTheirId, setSelectedTheirId] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  const handleSubmit = () => {
    onSubmit?.();
    onClose();
  };

  // Reset selection each time the modal opens (UI-only for now)
  useEffect(() => {
    if (isOpen) {
      setSelectedYourId(null);
      setSelectedTheirId(null);
    }
  }, [isOpen]);

  // Only allow players that are not locked for the current week
  const tradeableYourPlayers = useMemo(
    () => mockYourPlayers.filter((p) => !p.locked_for_week),
    []
  );
  const tradeableTheirPlayers = useMemo(
    () => mockTheirPlayers.filter((p) => !p.locked_for_week),
    []
  );

  const selectedYourPlayer = useMemo(
    () =>
      selectedYourId
        ? tradeableYourPlayers.find((p) => p.id === selectedYourId) ?? null
        : null,
    [selectedYourId, tradeableYourPlayers]
  );
  const selectedTheirPlayer = useMemo(
    () =>
      selectedTheirId
        ? tradeableTheirPlayers.find((p) => p.id === selectedTheirId) ?? null
        : null,
    [selectedTheirId, tradeableTheirPlayers]
  );

  const toggleSelected = (side: "yours" | "theirs", playerId: string) => {
    if (side === "yours") {
      setSelectedYourId((prev) => (prev === playerId ? null : playerId));
      return;
    }
    setSelectedTheirId((prev) => (prev === playerId ? null : playerId));
  };

  const PlayerIcon = ({ name, size }: { name: string; size: number }) => {
    const src = getPlayerIcon(name);
    if (!src) {
      return (
        <div
          className="shrink-0 grid place-items-center opacity-50"
          style={{ width: size, height: size }}
        >
          <span className="text-xs">?</span>
        </div>
      );
    }
    return (
      <div className="shrink-0" style={{ width: size, height: size }}>
        <Image src={src} alt={name} width={size} height={size} className="w-full h-full object-contain" />
      </div>
    );
  };

  const PlayerRow = ({
    player,
    selected,
    onToggle,
  }: {
    player: TradeRosterPlayerRow;
    selected: boolean;
    onToggle: () => void;
  }) => {
    return (
      <button
        type="button"
        onClick={onToggle}
        className={[
          "w-full text-left rounded-xl border px-3 py-2 flex items-center gap-3 transition",
          selected
            ? "border-primary bg-primary/10"
            : "border-base-300 bg-base-100 hover:bg-base-200/60",
        ].join(" ")}
      >
        <PlayerIcon name={player.player_name} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="font-medium truncate">{player.player_name}</div>
            <div className="text-xs opacity-70 shrink-0">R{player.round} · P{player.pick_number}</div>
          </div>
          <div className="text-xs opacity-70 truncate">{player.player_team}</div>
        </div>
      </button>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div
        className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-base-100 shadow-xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="propose-trade-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-base-300">
          <h2 id="propose-trade-title" className="text-xl font-semibold">
            Propose Trade
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Body: two-column trade layout */}
        <div className="flex-1 overflow-auto px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Your side */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium opacity-80">You are offering</h3>

              {/* Selected (big icons) */}
              <div className="rounded-xl border-base-300 bg-base-200/40 p-3 h-[140px] flex items-center justify-center">
                {selectedYourPlayer ? (
                  <button
                    key={selectedYourPlayer.id}
                    type="button"
                    onClick={() => toggleSelected("yours", selectedYourPlayer.id)}
                    className="p-2 rounded-2xl hover:bg-base-200/60 transition"
                    title="Click to remove"
                  >
                    <PlayerIcon name={selectedYourPlayer.player_name} size={96} />
                  </button>
                ) : null}
              </div>

              {/* Scroll list */}
              <div className="rounded-xl border border-base-300 bg-base-100 p-2">
                <div className="text-xs font-medium opacity-70 px-1 pb-2">
                  Your roster ({tradeableYourPlayers.length})
                </div>
                <div className="max-h-72 overflow-auto flex flex-col gap-2">
                  {tradeableYourPlayers.map((p) => (
                    <PlayerRow
                      key={p.id}
                      player={p}
                      selected={selectedYourId === p.id}
                      onToggle={() => toggleSelected("yours", p.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
            {/* Their side */}
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium opacity-80">
                In exchange for ({otherTeamName})
              </h3>

              {/* Selected (big icons) */}
              <div className="rounded-xl border border-base-300 bg-base-200/40 p-3 h-[140px] flex items-center justify-center">
                {selectedTheirPlayer ? (
                  <button
                    key={selectedTheirPlayer.id}
                    type="button"
                    onClick={() => toggleSelected("theirs", selectedTheirPlayer.id)}
                    className="p-2 rounded-2xl hover:bg-base-200/60 transition"
                    title="Click to remove"
                  >
                    <PlayerIcon name={selectedTheirPlayer.player_name} size={96} />
                  </button>
                ) : null}
              </div>

              {/* Scroll list */}
              <div className="rounded-xl border border-base-300 bg-base-100 p-2">
                <div className="text-xs font-medium opacity-70 px-1 pb-2">
                  Their roster ({tradeableTheirPlayers.length})
                </div>
                <div className="max-h-72 overflow-auto flex flex-col gap-2">
                  {tradeableTheirPlayers.map((p) => (
                    <PlayerRow
                      key={p.id}
                      player={p}
                      selected={selectedTheirId === p.id}
                      onToggle={() => toggleSelected("theirs", p.id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-base-300">
          <ButtonDefault variant="outline" size="md" onClick={onClose}>
            Cancel
          </ButtonDefault>
          <ButtonDefault variant="primary" size="md" onClick={handleSubmit}>
            Send proposal
          </ButtonDefault>
        </div>
      </div>
    </div>
  );
};

export default ProposeTradeModal;
