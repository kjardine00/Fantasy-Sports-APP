"use client";

import { useEffect, useActionState } from "react";
import { login } from "@/lib/server_actions/auth_actions";
import { useAuthModal } from "./AuthModalContext";
import ButtonDefault from "../Default/ButtonDefault";
import ExitButtonDefault from "../Default/ExitButtonDefault";

const LoginForm = () => {
  const { switchView, closeModal, onAuthSuccess } = useAuthModal();
  const [state, formAction, isPending] = useActionState(login, null);

  useEffect(() => {
    if (!state?.success) return;

    const handleSuccess = async () => {
      if (onAuthSuccess) {
        try {
          await onAuthSuccess();
        } catch (error) {
          console.error("Error in onAuthSuccess callback:", error);
        }
      }
      closeModal();
    };

    handleSuccess();
  }, [state?.success, closeModal, onAuthSuccess]);

  const isLoading = isPending || (state?.success && !!onAuthSuccess);

  return (
    <div className="flex items-center justify-center">
      <ExitButtonDefault onClick={closeModal} aria-label="Close" />
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body p-8">
          <h2 className="card-title text-2xl mb-2">Login to Fantasy Sports</h2>
          <p className="text-sm text-base-content/70 mb-2">
            This is a demo. No email or password is needed. Enter the demo to
            look around as a league member.
          </p>

          {state?.error && (
            <div className="alert alert-error mb-4">
              <span>{state.error}</span>
            </div>
          )}

          <form className="space-y-3" action={formAction}>
            <div className="form-control">
              <label className="label py-1" htmlFor="email">
                <span className="label-text font-medium text-base-content/50">
                  Email
                </span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                disabled
                readOnly
                tabIndex={-1}
                className="input input-bordered w-full opacity-60 cursor-not-allowed"
                title="Demo login does not use an email"
                placeholder="Not used in this demo"
                aria-disabled="true"
              />
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="password">
                <span className="label-text font-medium text-base-content/50">
                  Password
                </span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                disabled
                readOnly
                tabIndex={-1}
                className="input input-bordered w-full opacity-60 cursor-not-allowed"
                title="Demo login does not use a password"
                placeholder="Not used in this demo"
                aria-disabled="true"
              />
            </div>

            <div className="card-actions flex flex-col mt-6">
              <ButtonDefault
                variant="primary"
                type="submit"
                isLoading={isLoading}
                loadingText="Entering demo..."
                className="w-full"
              >
                Enter demo
              </ButtonDefault>

              <div className="divider mb-2">or</div>

              <ButtonDefault
                variant="secondary"
                type="button"
                onClick={() => switchView("register")}
                className="w-full"
              >
                Don't have an account? Sign Up
              </ButtonDefault>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
