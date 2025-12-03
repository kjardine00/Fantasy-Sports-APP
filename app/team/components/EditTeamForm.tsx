"use client";

import { useState, useEffect, useActionState } from "react";
import { updateTeamAction } from "@/lib/server_actions/member_actions";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

interface EditTeamFormProps {
  initialTeamName: string;
  initialTeamLogo: string;
  leagueId: string;
  teamId: string;
  onSuccess: () => void;
}

const EditTeamForm = ({
  initialTeamName,
  initialTeamLogo,
  leagueId,
  teamId,
  onSuccess,
}: EditTeamFormProps) => {
  const [state, formAction, isPending] = useActionState(
    updateTeamAction,
    null
  );
  const [teamName, setTeamName] = useState(initialTeamName);
  const [teamLogo, setTeamLogo] = useState(initialTeamLogo);

  useEffect(() => {
    if (!state?.success) return;

    const handleSuccess = async () => {
      onSuccess();
      window.location.reload();
    };

    handleSuccess();
  }, [state?.success, onSuccess]);

  const isLoading = isPending;

  return (
    <form className="space-y-3" action={formAction}>
      <input type="hidden" name="leagueId" value={leagueId} />
      <input type="hidden" name="teamId" value={teamId} />

      {state?.error && (
        <div className="alert alert-error mb-4">
          <span>{state.error}</span>
        </div>
      )}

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
          onChange={(e) => setTeamName(e.target.value)}
          className="input input-bordered w-full"
          placeholder="Enter team name"
        />
      </div>

      <div className="form-control">
        <label className="label py-1" htmlFor="teamLogo">
          <span className="label-text font-medium">Team Logo URL</span>
        </label>
        <input
          id="teamLogo"
          name="teamLogo"
          type="text"
          value={teamLogo}
          onChange={(e) => setTeamLogo(e.target.value)}
          className="input input-bordered w-full"
          placeholder="Enter team logo URL"
        />
        {teamLogo && (
          <div className="mt-2">
            <img
              src={teamLogo}
              alt="Team logo preview"
              className="size-16 object-contain"
              onError={(e) => {
                e.currentTarget.src = "/icons/baseball-bat.svg";
              }}
            />
          </div>
        )}
      </div>

      <div className="card-actions flex justify-end gap-2 mt-6">
        <ButtonDefault
          variant="secondary"
          type="button"
          onClick={onSuccess}
          disabled={isLoading}
        >
          Cancel
        </ButtonDefault>
        <ButtonDefault
          variant="primary"
          type="submit"
          isLoading={isLoading}
          loadingText="Saving..."
        >
          Save Changes
        </ButtonDefault>
      </div>
    </form>
  );
};

export default EditTeamForm