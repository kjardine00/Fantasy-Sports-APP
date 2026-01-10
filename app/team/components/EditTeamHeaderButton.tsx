"use client";

import React, { useState } from "react";
import EditTeamModal from "./EditTeamModal";

interface EditTeamHeaderButtonProps {
  teamName: string;
  teamLogo: string;
  leagueId: string;
  teamId: string;
}

const EditTeamHeaderButton = ({
  teamName,
  teamLogo,
  leagueId,
  teamId,
}: EditTeamHeaderButtonProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        className="btn btn-primary rounded-full shadow-lg hover:shadow-xl transition-all duration-200 gap-2"
        onClick={() => setIsModalOpen(true)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        Edit Team
      </button>

      <EditTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        teamName={teamName}
        teamLogo={teamLogo}
        leagueId={leagueId}
        teamId={teamId}
      />
    </>
  );
};

export default EditTeamHeaderButton;
