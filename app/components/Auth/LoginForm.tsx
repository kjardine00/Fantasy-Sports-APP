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

          {state?.error && (
            <div className="alert alert-error mb-4">
              <span>{state.error}</span>
            </div>
          )}

          <form className="space-y-3" action={formAction}>
            <div className="form-control">
              <label className="label py-1" htmlFor="email">
                <span className="label-text font-medium">Email</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="input input-bordered w-full"
                title="Enter your account's email address"
                placeholder="Enter your email"
              />
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="password">
                <span className="label-text font-medium">Password</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="input input-bordered w-full"
                title="Enter your password"
                placeholder="Enter your password"
              />
            </div>

            <div className="card-actions flex flex-col mt-6">
              <ButtonDefault
                variant="primary"
                type="submit"
                isLoading={isLoading}
                loadingText="Logging in..."
                className="w-full"
              >
                Log In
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
