import React, { useEffect, useState } from "react";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

interface CurrentDrafterProps {
  drafterTeamIcon?: string;
  drafterTeamName?: string;
  pickNumber?: number;
  isCurrentUser?: boolean;
}

const CurrentDrafter: React.FC<CurrentDrafterProps> = ({
  drafterTeamIcon,
  drafterTeamName,
  pickNumber,
  isCurrentUser = false,
}) => {
  const [isVisible, setIsVisible] = useState(true);
  const [displayData, setDisplayData] = useState({
    teamIcon: drafterTeamIcon,
    teamName: drafterTeamName,
    pickNumber,
  });

  // When props change, fade out, update, then fade in
  useEffect(() => {
    if (
      drafterTeamIcon !== displayData.teamIcon ||
      drafterTeamName !== displayData.teamName ||
      pickNumber !== displayData.pickNumber
    ) {
      // Fade out
      setIsVisible(false);
      
      // After fade out completes, update data and fade in
      const timer = setTimeout(() => {
        setDisplayData({
          teamIcon: drafterTeamIcon,
          teamName: drafterTeamName,
          pickNumber,
        });
        setIsVisible(true);
      }, 150); // Half of transition duration

      return () => clearTimeout(timer);
    }
  }, [drafterTeamIcon, drafterTeamName, pickNumber, displayData]);

  let teamIcon = displayData.pickNumber ? getDefaultTeamIcon(displayData.pickNumber) : "";
  if (!teamIcon) {
    teamIcon = "";
  }

  return (
    <div
      className={`flex flex-row items-center gap-2 ${isCurrentUser ? 'bg-secondary' : 'bg-base-200'} rounded-lg p-4 mx-4 transition-all duration-300 ease-in-out ${
        isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
      }`}
    >
      <div className="w-20">
        <img className="" src={displayData.teamIcon} alt={displayData.teamIcon} />
      </div>
      <div className="flex flex-col items-start">
        <p className="text-sm">ON THE CLOCK: PICK {displayData.pickNumber}</p>
        <p className="text-lg font-semibold">{displayData.teamName}</p>
      </div>
    </div>
  );
};

export default CurrentDrafter;
