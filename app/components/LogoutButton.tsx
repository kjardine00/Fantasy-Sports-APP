"use client";

import { logout } from "@/lib/server_actions/auth_actions";
import { useAlert } from "./Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";
import ButtonDefault from "./Default/ButtonDefault";

export default function LogoutButton({ className }: { className?: string }) {
  const { addAlert } = useAlert();

  const handleLogout = async () => {
    addAlert({
      message: "Log out successful",
      type: AlertType.INFO,
      duration: 2000,
    });
    sessionStorage.removeItem("tempLeagueData");

    await logout();
  };

  return (
    <ButtonDefault variant="secondary" onClick={handleLogout} className={className || "w-full"}>
      Log Out
    </ButtonDefault>
  );
}
