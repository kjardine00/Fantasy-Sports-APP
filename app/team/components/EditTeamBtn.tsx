"use client";

import React, { useState } from "react";
import EditTeamModal from "./EditTeamModal";

interface EditTeamButtonProps {
  teamName: string;
  teamLogo: string;
  leagueId: string;
  teamId: string;
}

const EditTeamButton = ({
  teamName,
  teamLogo,
  leagueId,
  teamId,
}: EditTeamButtonProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button
        className="setting-btn btn btn-outline rounded-full"
        onClick={() => setIsModalOpen(true)}
      >
        <img
          src="/icons/setting-gear-icon.svg"
          alt="edit team"
          className="w-6 h-6 invert text-info"
        />
        <h4 className="text-sm text-info font-semibold">Edit Team</h4>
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

export default EditTeamButton;