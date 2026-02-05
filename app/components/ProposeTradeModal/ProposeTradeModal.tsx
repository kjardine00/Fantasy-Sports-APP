"use client";

import { useEffect, useMemo, useState } from "react";
import ButtonDefault from "../Default/ButtonDefault";
import { ArrowLeftRight, ChevronDown, X } from "lucide-react";
import {
  mockTheirPlayers,
  mockYourPlayers,
  enrichedRosterToTradeRows,
  type TradeRosterPlayerRow,
} from "./mockTradePlayers";
import SelectedPlayerSlot from "./SelectedPlayerSlot";
import TradeRosterList from "./TradeRosterList";
import { getEnrichedRosterForWeekAction } from "@/lib/server_actions/roster_actions";
import { createTradeProposalAction } from "@/lib/server_actions/trade_actions";

export interface TradeTeamOption {
  id: string;
  teamName: string;
  /** Used to fetch their roster for the selected week */
  userId: string;
  /** League member's team icon URL for slot background */
  teamIcon?: string | null;
}

export interface ProposeTradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Current week number for roster fetches (required when using real rosters) */
  weekNumber?: number;
  /** League id for roster fetches (required when using real rosters) */
  leagueId?: string;
  /** Your roster for the current week; when omitted, mock data is used (e.g. test page) */
  yourRoster?: TradeRosterPlayerRow[];
  /** Other league teams for the "Select team" dropdown (from league context) */
  otherTeams?: TradeTeamOption[];
  /** Current user's league member team_icon for "You are offering" slot background */
  yourTeamIcon?: string | null;
  /** Preselect this team in the dropdown (e.g. when opening from their team page) */
  initialSelectedTeamId?: string;
  /** Optional: team name of the other party when no selection (for display) */
  otherTeamName?: string;
  /** Optional: called when user submits the proposal (UI only for now) */
  onSubmit?: () => void | Promise<void>;
}

const ProposeTradeModal = ({
  isOpen,
  onClose,
  weekNumber = 1,
  leagueId,
  yourRoster,
  otherTeams = [],
  yourTeamIcon,
  initialSelectedTeamId,
  otherTeamName = "Other Team",
  onSubmit,
}: ProposeTradeModalProps) => {
  const [selectedYourId, setSelectedYourId] = useState<string | null>(null);
  const [selectedTheirId, setSelectedTheirId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>(initialSelectedTeamId ?? "");
  const [theirRoster, setTheirRoster] = useState<TradeRosterPlayerRow[]>([]);
  const [theirRosterLoading, setTheirRosterLoading] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  const handleSubmit = async () => {
    // Fire optional UI callback first
    await onSubmit?.();

    // Persist a basic trade proposal if we have enough context
    if (
      leagueId &&
      selectedTeamId &&
      selectedYourPlayer &&
      selectedTheirPlayer
    ) {
      const toTeam = otherTeams.find((t) => t.id === selectedTeamId);
      if (toTeam?.userId) {
        try {
          await createTradeProposalAction({
            leagueId,
            toUserId: toTeam.userId,
            fromPlayerId: selectedYourPlayer.player_id,
            toPlayerId: selectedTheirPlayer.player_id,
          });
        } catch (err) {
          console.error("Failed to create trade proposal:", err);
        }
      }
    }

    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      setSelectedYourId(null);
      setSelectedTheirId(null);
      setSelectedTeamId(initialSelectedTeamId ?? "");
      setTheirRoster([]);
    }
  }, [isOpen, initialSelectedTeamId]);

  // Fetch their roster when a team is selected and we have league context
  useEffect(() => {
    if (!isOpen || !selectedTeamId || !leagueId || !otherTeams.length) {
      setTheirRoster([]);
      return;
    }
    const team = otherTeams.find((t) => t.id === selectedTeamId);
    if (!team?.userId) {
      setTheirRoster([]);
      return;
    }
    setTheirRosterLoading(true);
    getEnrichedRosterForWeekAction(leagueId, team.userId, weekNumber)
      .then((result) => {
        if (result.data) {
          setTheirRoster(enrichedRosterToTradeRows(result.data));
        } else {
          setTheirRoster([]);
        }
      })
      .catch(() => setTheirRoster([]))
      .finally(() => setTheirRosterLoading(false));
  }, [isOpen, selectedTeamId, leagueId, weekNumber, otherTeams]);

  const tradeableYourPlayers = useMemo(() => {
    const source = yourRoster ?? mockYourPlayers;
    return source.filter((p) => !p.locked_for_week);
  }, [yourRoster]);
  const tradeableTheirPlayers = useMemo(() => {
    const source =
      leagueId && otherTeams.length
        ? theirRoster
        : theirRoster.length > 0
          ? theirRoster
          : mockTheirPlayers;
    return source.filter((p) => !p.locked_for_week);
  }, [leagueId, otherTeams.length, theirRoster]);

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

  const selectedTeamIcon =
    selectedTeamId && otherTeams.length > 0
      ? otherTeams.find((t) => t.id === selectedTeamId)?.teamIcon ?? null
      : null;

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
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
              >
                <option value="" disabled>
                  Select team
                </option>
                {otherTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.teamName}
                  </option>
                ))}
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
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2 md:gap-2">
            <div className="flex flex-col gap-2">
              <SelectedPlayerSlot
                player={selectedYourPlayer}
                onRemove={() =>
                  selectedYourPlayer &&
                  toggleSelected("yours", selectedYourPlayer.id)
                }
                showTeamJersey
                emptyLabel="You are offering"
                teamIconUrl={yourTeamIcon ?? undefined}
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
              <SelectedPlayerSlot
                player={selectedTheirPlayer}
                onRemove={() =>
                  selectedTheirPlayer &&
                  toggleSelected("theirs", selectedTheirPlayer.id)
                }
                showTeamJersey
                emptyLabel="In exchange for"
                teamIconUrl={selectedTeamIcon ?? undefined}
              />
              <TradeRosterList
                title="Their roster"
                players={tradeableTheirPlayers}
                selectedId={selectedTheirId}
                onSelect={(id) => toggleSelected("theirs", id)}
                isLoading={theirRosterLoading}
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
