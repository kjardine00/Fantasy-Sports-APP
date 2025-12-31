"use client";

import React from "react";
import { League, LeagueSettings } from "@/lib/types";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

interface LeagueRowProps {
  league: League;
  isJoining: boolean;
  onJoin: (leagueId: string) => void;
}

const LeagueRow = ({ league, isJoining, onJoin }: LeagueRowProps) => {
  const settings = league.settings as LeagueSettings | null;
  const totalTeams = settings?.numberOfTeams ?? 0;
  const currentMembers = (league as any).currentMembers ?? 0;
  const rosterSize = settings?.rosterSize ?? 0;
  const chemistryMultiplier = settings?.chemistryMultiplier ?? 0;
  const draftDate = (league as any).draftDate;

  return (
    <div className="flex items-center justify-between p-4 bg-base-200 rounded-lg border border-base-300 hover:bg-base-300 transition-colors">
      <div className="flex-1">
        <h3 className="text-lg font-semibold mb-2">{league.name}</h3>
        <div className="flex flex-wrap gap-4 text-sm text-base-content/70">
          <span>
            <span className="font-semibold">Members:</span> {currentMembers} / {totalTeams}
          </span>
          <span>
            <span className="font-semibold">Status:</span>{" "}
            <span className="badge badge-sm">
              {league.draft_completed ? "Draft Complete" : "Draft Pending"}
            </span>
          </span>
          {draftDate && (
            <span>
              <span className="font-semibold">Draft Date:</span>{" "}
              {new Date(draftDate).toLocaleDateString()}
            </span>
          )}
          <span>
            <span className="font-semibold">Chemistry Multiplier:</span> {chemistryMultiplier}x
          </span>
          <span>
            <span className="font-semibold">Roster Size:</span> {rosterSize}
          </span>
          {league.created_at && (
            <span>
              <span className="font-semibold">Created:</span>{" "}
              {new Date(league.created_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      <div className="ml-4">
        <ButtonDefault
          onClick={() => onJoin(league.id!)}
          disabled={isJoining}
          variant="primary"
        >
          {isJoining ? "Joining..." : "Join"}
        </ButtonDefault>
      </div>
    </div>
  );
};

export default LeagueRow;

