"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { getCurrentUser } from "@/lib/contexts/UserContext";
import TokenValidator from "../components/TokenValidator";
import AuthRedirect from "../components/AuthRedirect";
import type { AuthUser } from "@/lib/types/auth_types";
import { subscribeLocalDbChange } from "@/lib/local-db/events";

export default function InvitePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const token = params.token as string;
  const autoJoin = searchParams.get("autoJoin") === "true";
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const current = await getCurrentUser();
      if (!cancelled) {
        setUser(current.user);
        setReady(true);
      }
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, []);

  if (!ready) return null;

  if (!user) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <div className="card w-96 bg-base-100 shadow-xl">
          <div className="card-body text-center">
            <h2 className="card-title text-2xl mb-4">League Invite</h2>
            <p className="mb-6">You've been invited to join a league! Please log in or create an account to continue.</p>
            <AuthRedirect view="login" />
          </div>
        </div>
      </div>
    );
  }

  return <TokenValidator token={token} user={user} autoJoin={autoJoin} />;
}
