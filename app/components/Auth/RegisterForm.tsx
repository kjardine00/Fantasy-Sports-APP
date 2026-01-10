"use client";

import { useEffect, useActionState } from "react";
import { signup } from "@/lib/server_actions/auth_actions";
import { useAuthModal } from "./AuthModalContext";
import ButtonDefault from "../Default/ButtonDefault";
import ExitButtonDefault from "../Default/ExitButtonDefault";

const RegisterForm = () => {
  const { switchView, closeModal, onAuthSuccess } = useAuthModal();
  const [state, formAction, isPending] = useActionState(signup, null);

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
          <h2 className="card-title text-2xl mb-2">Join a League Today</h2>

          {state?.error && (
            <div className="alert alert-error mb-4">
              <span>{state.error}</span>
            </div>
          )}

          <form className="space-y-3" action={formAction}>
            <div className="form-control">
              <label className="label py-1" htmlFor="name">
                <span className="label-text font-medium">Manager Name</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="input input-bordered w-full"
                pattern="^[a-zA-Z\s]+$"
                maxLength={32}
                title="Must be only letters and spaces, maximum 32 characters"
                placeholder="Enter your manager name"
              />
            </div>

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
                pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
                title="Must be a valid email address in the format: name@domain.com"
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
                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                title="Must be more than 8 characters, including number, lowercase letter, uppercase letter"
                placeholder="Enter your password"
              />
            </div>

            <div className="form-control">
              <label className="label py-1" htmlFor="confirmPassword">
                <span className="label-text font-medium">Confirm Password</span>
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="input input-bordered w-full"
                pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
                title="Passwords must match"
                placeholder="Confirm your password"
              />
            </div>

            <div className="card-actions flex flex-col mt-6">
              <ButtonDefault
                variant="primary"
                type="submit"
                isLoading={isLoading}
                loadingText="Signing up..."
                className="w-full"
              >
                Sign Up
              </ButtonDefault>

              <div className="divider mb-2">or</div>

              <ButtonDefault
                variant="secondary"
                type="button"
                onClick={() => switchView("login")}
                className="w-full"
              >
                Already have an account? Log In
              </ButtonDefault>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
