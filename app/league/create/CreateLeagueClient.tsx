"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { createLeagueAction } from "@/lib/server_actions/leagues_actions";
import { AlertType } from "@/lib/types/alert_types";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { useAuthModal } from "@/app/components/Auth/AuthModalContext";
import ButtonDefault from "@/app/components/Default/ButtonDefault";

const ALERT_DURATION = 5000;

const CreateLeagueClient = () => {
  const router = useRouter();
  const { addAlert } = useAlert();
  const { openAuthModal, closeModal } = useAuthModal();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingFormDataRef = useRef<FormData | null>(null);

  const handleSuccess = (shortCode: string) => {
    addAlert({
      message: "League created successfully",
      type: AlertType.SUCCESS,
      duration: ALERT_DURATION,
    });
    router.push(`/league/${shortCode}`);
  };

  const handleError = (error: string) => {
    addAlert({
      message: error,
      type: AlertType.ERROR,
      duration: ALERT_DURATION,
    });
  };

  const handleRetryAfterAuth = async () => {
    if (!pendingFormDataRef.current) return;

    setIsSubmitting(true);
    try {
      const retryResult = await createLeagueAction(pendingFormDataRef.current);
      pendingFormDataRef.current = null;

      if (retryResult.success) {
        const shortCode = retryResult.data.league.short_code;
        if (shortCode) {
          handleSuccess(shortCode);
        } else {
          handleError("League created but short code is missing");
        }
        closeModal();
      } else {
        handleError(retryResult.error);
        closeModal();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);

    try {
      const result = await createLeagueAction(formData);

      if (result.success) {
        const shortCode = result.data.league.short_code;
        if (shortCode) {
          handleSuccess(shortCode);
        } else {
          handleError("League created but short code is missing");
        }
      } else if (result.errorCode === "AUTH_REQUIRED") {
        pendingFormDataRef.current = formData;
        openAuthModal("login", {
          isDismissible: false,
          onAuthSuccess: handleRetryAfterAuth,
        });
      } else {
        handleError(result.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="card w-full max-w-2xl bg-base-100 shadow-xl">
        <div className="card-body p-8">
          <h1 className="card-title text-2xl mb-2">Create League</h1>

          <form action={handleSubmit} className="space-y-3">
            <div className="form-control">
              <label className="label py-1" htmlFor="name">
                <span className="label-text font-medium">League Name</span>
              </label>
              <input
                id="name"
                type="text"
                className="input input-bordered w-full"
                placeholder="Enter league name"
                name="name"
                required
              />
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="numberOfTeams">
                <span className="label-text font-medium">Number of Teams</span>
              </label>
              <select
                id="numberOfTeams"
                className="select select-bordered w-full"
                defaultValue="10"
                name="numberOfTeams"
              >
                <option disabled={true}>Number of Teams</option>
                <option value="4">4</option>
                <option value="6">6</option>
                <option value="8">8</option>
                <option value="10">10</option>
                <option value="12">12</option>
              </select>
            </div>

            <div className="form-control">
              <label className="label cursor-pointer py-1 justify-between">
                <span className="label-text font-medium">Use Chemistry</span>
                <div
                  className="tooltip tooltip-right"
                  data-tip="Players with Chemistry will gain bonus points if they are both active when one scores"
                >
                  <input
                    id="useChemistry"
                    type="checkbox"
                    defaultChecked
                    className="toggle"
                    name="useChemistry"
                  />
                </div>
              </label>
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="numOfDuplicatePlayers">
                <span className="label-text font-medium">
                  Number of Duplicate Players
                </span>
              </label>
              <select
                id="numOfDuplicatePlayers"
                defaultValue="10"
                className="select select-bordered w-full"
                name="numOfDuplicatePlayers"
              >
                <option disabled={true}>Number of Duplicate Players</option>
                <option>None</option>
                <option>1</option>
                <option>2</option>
                <option>3</option>
              </select>
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="isPublic">
                <span className="label-text font-medium">Make League Viewable to Public:</span>
              </label>
              <select
                id="isPublic"
                className="select select-bordered w-full"
                defaultValue="No"
                name="isPublic"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>

            <div className="card-actions justify-end mt-6">
              <ButtonDefault
                variant="primary"
                size="lg"
                type="submit"
                isLoading={isSubmitting}
                loadingText="Creating..."
              >
                Create League
              </ButtonDefault>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateLeagueClient;
