"use client";

import React from "react";
import { useAuthModal } from "../../Auth/AuthModalContext";
import ButtonDefault from "../../Default/ButtonDefault";

const AuthButtons = () => {
  const { openAuthModal } = useAuthModal();

  return (
    <div className="flex items-center gap-2">
      <ButtonDefault
        variant="primary"
        onClick={() => {
          openAuthModal("login");
        }}
        className="flex-1 min-w-24"
      >
        Log In
      </ButtonDefault>
      <ButtonDefault
        variant="outline"
        onClick={() => {
          openAuthModal("register");
        }}
        className="flex-1 min-w-24"
      >
        Sign Up
      </ButtonDefault>
    </div>
  );
};

export default AuthButtons;
