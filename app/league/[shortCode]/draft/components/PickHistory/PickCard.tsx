import React from 'react'
import { getPlayerIcon } from "@/lib/constants/assets";

//Icon
//Name
//Drafted By
//Round # Pick #

type PickCardProps = {
  name: string;
  displayName: string;
  draftedBy: string;
  round: number;
  pick: number;
};

const PickCard = ({
  name,
  displayName,
  draftedBy,
  round,
  pick,
}: PickCardProps) => {
  const playerIcon = getPlayerIcon(name);

  return (
    <div>
      <div className="flex items-center gap-3 bg-base-200 p-2 rounded-md">
        <div className="avatar shrink-0">
          <div className="mask mask-squircle h-12 w-12">
              {playerIcon ? (
                <img src={playerIcon} alt={name} />
              ) : (
                <div className="bg-neutral text-neutral-content w-full h-full flex items-center justify-center">
                  <span>{displayName?.charAt(0)?.toUpperCase() || "?"}</span>
                </div>
              )}
            </div>
          </div>
        <div>
          <div className="font-bold">{displayName}</div>
          <div className="text-sm opacity-50">
            R{round}, P{pick} - {draftedBy}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PickCard