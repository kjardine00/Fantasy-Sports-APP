"use client";

import React, { useState, useCallback } from "react";
import { getRealTeamLogo } from "@/lib/constants/real-team-assets";
import PlayerRow from "./PlayerRow";

type PlayerRowProps = {
  id: string;
  name: string;
  displayName: string;
  team: string;
  type: string;
  bat: string;
  pitch: string;
  field: string;
  run: string;
  chem: string[];
  onTheClock: boolean;
  buttonSubmit: () => void;
  isPicking?: boolean;
};

type PlayerTableProps = {
  playerRows: PlayerRowProps[];
};

const PlayerTable = ({ playerRows }: PlayerTableProps) => {
  // Track which team collapsibles are open so they stay open after queue/pick (re-render)
  const [openTeams, setOpenTeams] = useState<Set<string>>(() => new Set());
  const toggleTeam = useCallback((teamName: string) => {
    setOpenTeams((prev) => {
      const next = new Set(prev);
      if (next.has(teamName)) next.delete(teamName);
      else next.add(teamName);
      return next;
    });
  }, []);

  // Group players by team (use "Other" for empty team name)
  const playersByTeam = playerRows.reduce(
    (acc, row) => {
      const teamKey = row.team?.trim() || "Other";
      if (!acc[teamKey]) acc[teamKey] = [];
      acc[teamKey].push(row);
      return acc;
    },
    {} as Record<string, PlayerRowProps[]>
  );
  const teamNames = Object.keys(playersByTeam).sort();

  return (
    <div className="flex flex-col gap-2">
        {teamNames.map((teamName) => {
          const teamLogoUrl = getRealTeamLogo(teamName);
          const isOpen = openTeams.has(teamName);
          return (
            <div
              key={teamName}
              className={[
                "collapse collapse-arrow border border-base-300 rounded-lg overflow-hidden",
                !teamLogoUrl && "bg-base-100",
                isOpen && "collapse-open",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <input
                type="checkbox"
                checked={isOpen}
                onChange={() => toggleTeam(teamName)}
                className="peer sr-only"
                aria-hidden
              />
              <div
                role="button"
                tabIndex={0}
                className={[
                  "collapse-title font-semibold relative min-h-12 py-3 px-4 overflow-hidden cursor-pointer",
                  !teamLogoUrl && "bg-base-100",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => toggleTeam(teamName)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleTeam(teamName);
                  }
                }}
              >
                {teamLogoUrl && (
                  <div
                    className="absolute inset-0 pointer-events-none bg-no-repeat"
                    style={{
                      backgroundImage: `url("${encodeURI(teamLogoUrl)}")`,
                      backgroundSize: "55%",
                      backgroundPosition: "35% center",
                      opacity: 0.5,
                      maskImage:
                        "linear-gradient(to right, black 0%, black 45%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to right, black 0%, black 45%, transparent 100%)",
                    }}
                    aria-hidden
                  />
                )}
                {teamLogoUrl && (
                  <div
                    className="absolute inset-0 pointer-events-none bg-base-100/55"
                    aria-hidden
                  />
                )}
                <span className="relative z-10">{teamName}</span>
              </div>
              <div className="collapse-content bg-base-100">
                <div className="flex flex-wrap gap-3 pt-2 pb-1">
                  {playersByTeam[teamName].map((player) => (
                    <PlayerRow key={player.id} {...player} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default React.memo(PlayerTable);
