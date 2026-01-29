"use client";

import { useEffect, useMemo, useState } from "react";
import ButtonDefault from "../Default/ButtonDefault";
import { ArrowLeftRight, ChevronDown, X } from "lucide-react";
import { mockTheirPlayers, mockYourPlayers } from "./mockTradePlayers";
import SelectedPlayerSlot from "./SelectedPlayerSlot";
import TradeRosterList from "./TradeRosterList";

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

  useEffect(() => {
    if (isOpen) {
      setSelectedYourId(null);
      setSelectedTheirId(null);
    }
  }, [isOpen]);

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
        <div className="flex items-center justify-between px-6 py-4 border-b border-base-300">
          <h2 id="propose-trade-title" className="text-2xl font-semibold">
            Propose Trade
          </h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                className="select select-bordered select-sm h-9 min-h-9 rounded-full max-w-[200px] bg-base-100 pl-4 pr-9 text-sm appearance-none"
                aria-label="Select team"
                defaultValue=""
              >
                <option value="" disabled>
                  Select team
                </option>
                {/* Team options will be populated when team selector is wired up */}
              </select>
              <ChevronDown
                className="absolute right-3 top-1/2 -translate-y-1/2 size-5 pointer-events-none opacity-70"
                aria-hidden
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm btn-circle"
              aria-label="Close"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2 md:gap-2">
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium opacity-80">
                You are offering
              </h3>
              <SelectedPlayerSlot
                player={selectedYourPlayer}
                onRemove={() =>
                  selectedYourPlayer &&
                  toggleSelected("yours", selectedYourPlayer.id)
                }
                showTeamJersey
              />
              <TradeRosterList
                title="Your roster"
                players={tradeableYourPlayers}
                selectedId={selectedYourId}
                onSelect={(id) => toggleSelected("yours", id)}
              />
            </div>
            <div className="flex flex-col gap-2 items-center">
              <div className="h-6 shrink-0" aria-hidden />
              <div className="h-[140px] w-8 shrink-0 flex items-center justify-center" aria-hidden>
                <ArrowLeftRight className="size-8 opacity-60" />
              </div>
              <div className="flex-1 min-h-0" aria-hidden />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-medium opacity-80">
                In exchange for ({otherTeamName})
              </h3>
              <SelectedPlayerSlot
                player={selectedTheirPlayer}
                onRemove={() =>
                  selectedTheirPlayer &&
                  toggleSelected("theirs", selectedTheirPlayer.id)
                }
                showTeamJersey
              />
              <TradeRosterList
                title="Their roster"
                players={tradeableTheirPlayers}
                selectedId={selectedTheirId}
                onSelect={(id) => toggleSelected("theirs", id)}
              />
            </div>
          </div>
        </div>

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
