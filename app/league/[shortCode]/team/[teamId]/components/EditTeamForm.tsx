"use client";

import { useState, useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { updateTeamAction } from "@/lib/server_actions/member_actions";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import TeamIconSelector from "./TeamIconSelector";
import { getDefaultTeamIcon } from "@/lib/constants/assets";

interface EditTeamFormProps {
  initialTeamName: string;
  initialTeamLogo: string;
  leagueId: string;
  teamId: string;
  onSuccess: () => void;
  isDismissible?: boolean;
}

const EditTeamForm = ({
  initialTeamName,
  initialTeamLogo,
  leagueId,
  teamId,
  onSuccess,
  isDismissible = true,
}: EditTeamFormProps) => {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    updateTeamAction,
    null
  );
  const [teamName, setTeamName] = useState(initialTeamName);
  const [teamLogo, setTeamLogo] = useState(initialTeamLogo);
  const [teamNameError, setTeamNameError] = useState<string>("");

  // Auto-select a random icon if no icon is selected on mount
  useEffect(() => {
    if (!initialTeamLogo || initialTeamLogo.trim() === "") {
      const randomIndex = Math.floor(Math.random() * 48) + 1; // Random number between 1-48
      const randomIcon = getDefaultTeamIcon(randomIndex);
      if (randomIcon) {
        setTeamLogo(randomIcon);
      }
    }
  }, []); // Only run on mount

  useEffect(() => {
    if (!state?.success) return;

    const handleSuccess = async () => {
      onSuccess();
      router.refresh();
    };

    handleSuccess();
  }, [state?.success, onSuccess, router]);

  const isLoading = isPending;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // Validate team name
    const trimmedTeamName = teamName.trim();
    if (!trimmedTeamName) {
      e.preventDefault();
      setTeamNameError("Team name is required");
      return;
    }
    
    // Update team name to trimmed version
    if (teamName !== trimmedTeamName) {
      setTeamName(trimmedTeamName);
      const nameInput = e.currentTarget.querySelector('input[name="teamName"]') as HTMLInputElement;
      if (nameInput) {
        nameInput.value = trimmedTeamName;
      }
    }
    
    // Validate team logo
    if (!teamLogo || teamLogo.trim() === "") {
      // This shouldn't happen if random icon selection works, but just in case
      const randomIndex = Math.floor(Math.random() * 48) + 1;
      const randomIcon = getDefaultTeamIcon(randomIndex);
      if (randomIcon) {
        setTeamLogo(randomIcon);
        // Update the hidden input value
        const logoInput = e.currentTarget.querySelector('input[name="teamLogo"]') as HTMLInputElement;
        if (logoInput) {
          logoInput.value = randomIcon;
        }
      }
    }

    setTeamNameError("");
    // Let the form submit normally with formAction
  };

  return (
    <form className="space-y-3" action={formAction} onSubmit={handleSubmit}>
      <input type="hidden" name="leagueId" value={leagueId} />
      <input type="hidden" name="teamId" value={teamId} />
      <input type="hidden" name="teamLogo" value={teamLogo} />

      {state?.error && (
        <div className="alert alert-error mb-4">
          <span>{state.error}</span>
        </div>
      )}

      <TeamIconSelector
        selectedIcon={teamLogo}
        onIconSelect={setTeamLogo}
      />

      <div className="form-control">
        <label className="label py-1" htmlFor="teamName">
          <span className="label-text font-medium">Team Name</span>
        </label>
        <input
          id="teamName"
          name="teamName"
          type="text"
          required
          value={teamName}
          onChange={(e) => {
            setTeamName(e.target.value);
            if (teamNameError) {
              setTeamNameError("");
            }
          }}
          className={`input input-bordered w-full ${teamNameError ? "input-error" : ""}`}
          placeholder="Enter team name"
        />
        {teamNameError && (
          <label className="label">
            <span className="label-text-alt text-error">{teamNameError}</span>
          </label>
        )}
      </div>

      <div className="card-actions flex justify-end gap-2 mt-6">
        {isDismissible && (
          <ButtonDefault
            variant="secondary"
            type="button"
            onClick={onSuccess}
            disabled={isLoading}
          >
            Cancel
          </ButtonDefault>
        )}
        <ButtonDefault
          variant="primary"
          type="submit"
          isLoading={isLoading}
          loadingText="Saving..."
        >
          Save
        </ButtonDefault>
      </div>
    </form>
  );
};

export default EditTeamForm