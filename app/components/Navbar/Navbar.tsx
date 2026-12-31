"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/contexts/UserContext";
import DefaultLinks from "./components/DefaultLinks";
import AuthButtons from "./components/AuthButtons";
import MyLeaguesDropdown from "./components/MyLeaguesDropdown";
import LogoutButton from "@/app/components/LogoutButton";
import Image from "next/image";
import { subscribeLocalDbChange } from "@/lib/local-db/events";
import type { AuthUser } from "@/lib/types/auth_types";

const Navbar = ({ visible }: { visible: boolean }) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const current = await getCurrentUser();
      if (!cancelled) setUser(current.user);
    };
    void load();
    return subscribeLocalDbChange(() => {
      void load();
    });
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div className="navbar bg-base-200/80 backdrop-blur supports-backdrop-filter:bg-base-200/70 border-b border-base-300 shadow-sm fixed top-11 left-0 right-0 z-50 h-20">
      <div className="flex-1">
        <Link className="text-xl md:text-2xl px-4 md:px-6 font-bold tracking-tight" href="/">
          <span className="flex items-center gap-2">
            <Image src="/assets/league-logo.png" alt="Fantasy Sports" width={1600} height={896} className="w-auto h-18 m-1" />
            Fantasy League
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-1 md:gap-2 px-2 md:px-4">
        {user ? (
          <>
            <DefaultLinks />
            <MyLeaguesDropdown userId={user.id} />
            <LogoutButton className="w-auto" />
          </>
        ) : (
          <>
            <DefaultLinks />
            <AuthButtons />
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
