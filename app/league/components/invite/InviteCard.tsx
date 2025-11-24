"use client";

import { useState, useEffect } from "react";
import { sendLeagueInviteAction } from "@/lib/server_actions/invite_actions";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import ExitButtonDefault from "@/app/components/Default/ExitButtonDefault";

interface InviteCardProps {
  isVisible: boolean;
  onClose: () => void;
  leagueId: string;
  leagueName: string;
}

const InviteCard = ({
  isVisible,
  onClose,
  leagueId,
  leagueName,
}: InviteCardProps) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    if (isVisible) {
      document.addEventListener("keydown", handleEsc);
      return () => document.removeEventListener("keydown", handleEsc);
    }
  }, [isVisible, onClose, isLoading]);

  const handleEmailInvite = async () => {
    if (!email || isLoading) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("leagueId", leagueId);

      const result = await sendLeagueInviteAction(formData);

      if (result.error) {
        setMessage({ text: result.error, type: "error" });
      } else {
        setMessage({ text: "Invitation sent successfully", type: "success" });
        setEmail("");
      }
    } catch (error) {
      setMessage({ text: "Failed to send invitation", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="relative flex items-center justify-center">
      <ExitButtonDefault onClick={onClose} disabled={isLoading} aria-label="Close"/>
      <div className="card w-96 bg-base-100 shadow-xl">
        <div className="card-body p-8">
          <h2 className="card-title text-2xl mb-2">Invite your friends</h2>

          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); handleEmailInvite(); }}>
            <div className="form-control">
              <label className="label py-1" htmlFor="email">
                <span className="label-text font-medium">Email</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input input-bordered w-full"
                title="Enter your account's email address"
                placeholder="Enter your email"
              />
            </div>

            {message && (
              <div
                className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`}
              >
                <span>{message.text}</span>
              </div>
            )}

            <div className="card-actions py-2">
              <ButtonDefault
                variant="primary"
                shape="rounded-full"
                onClick={handleEmailInvite}
                disabled={isLoading || !email}
                isLoading={isLoading}
                loadingText="Sending..."
                className="w-full"
              >
                Send Email Invite
              </ButtonDefault>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default InviteCard;
