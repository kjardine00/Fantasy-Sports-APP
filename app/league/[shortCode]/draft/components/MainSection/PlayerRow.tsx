"use client";

import React from "react";
import { getPlayerIcon } from "@/lib/constants/assets";
import { getCharacterClassLabel } from "@/lib/constants/character-data";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

interface PlayerRowProps {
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
}

const PlayerRow = ({
  id,
  name,
  displayName,
  team,
  type,
  onTheClock,
  buttonSubmit,
  isPicking = false,
}: PlayerRowProps) => {
  const playerIcon = getPlayerIcon(name);
  const typeLabel = getCharacterClassLabel(Number(type));

  if (!playerIcon) {
    return null;
  }
  const buttonText = onTheClock ? "Pick" : "Queue";
  const buttonDisabled = isPicking;

  return (
    <div className="card bg-base-200 border border-base-300 rounded-lg shadow-sm w-full min-w-[180px] max-w-[240px]">
      <div className="card-body p-3 gap-2">
        <div className="flex items-center gap-3">
          <div className="tooltip shrink-0 min-w-12 min-h-12" data-tip={name}>
            <div className="avatar size-12">
              <div className="mask mask-squircle w-12 h-12">
                <img
                  src={playerIcon}
                  alt={name}
                  className="object-contain w-full h-full"
                />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold truncate text-sm">{displayName}</div>
            {team && (
              <div className="text-xs opacity-70 truncate">{team}</div>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="badge badge-sm badge-outline">{typeLabel}</span>
          <ButtonDefault
            variant="info"
            size="md"
            onClick={buttonSubmit}
            className="min-w-14 shrink-0"
            disabled={buttonDisabled}
          >
            {isPicking ? "..." : buttonText}
          </ButtonDefault>
        </div>
      </div>
    </div>
  );
};

export default React.memo(PlayerRow);
