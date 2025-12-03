"use client";

import React, { useEffect } from "react";
import EditTeamForm from "./EditTeamForm";
import ExitButtonDefault from "@/app/components/Default/ExitButtonDefault";

interface EditTeamModalProps {
  isOpen: boolean;
  onClose: () => void;
  teamName: string;
  teamLogo: string;
  leagueId: string;
  teamId: string;
}

const EditTeamModal = ({
  isOpen,
  onClose,
  teamName,
  teamLogo,
  leagueId,
  teamId,
}: EditTeamModalProps) => {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        onClick={onClose}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-center">
          <ExitButtonDefault onClick={onClose} aria-label="Close" />
          <div className="card w-full max-w-2xl bg-base-100 shadow-xl">
            <div className="card-body p-8">
              <h2 className="card-title text-2xl mb-4">Edit Team</h2>
              <EditTeamForm
                initialTeamName={teamName}
                initialTeamLogo={teamLogo}
                leagueId={leagueId}
                teamId={teamId}
                onSuccess={onClose}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditTeamModal;