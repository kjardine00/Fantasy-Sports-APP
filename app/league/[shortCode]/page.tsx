"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  House,
  FileQuestion,
  CalendarCheck,
  Settings,
  ScrollText,
} from "lucide-react";
import { useLeague } from "./LeagueContext";
import MyTeamCard from "../components/MyTeamCard";
import MainLeagueContentCard from "../components/MainLeagueContentCard";
import RecentActivity from "../components/RecentActivity";
import EditTeamModal from "./team/[teamId]/components/EditTeamModal";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";

const QUICK_LINKS = [
  { icon: House, label: "Home", href: () => "/" },
  { icon: CalendarCheck, label: "Schedule", href: (shortCode: string) => `/league/${shortCode}/schedule` },
  { icon: Settings, label: "Settings", href: (shortCode: string) => `/league/${shortCode}/settings` },
  { icon: ScrollText, label: "Rules", href: (shortCode: string) => shortCode ? `/rules?from=${shortCode}` : "/rules" },
  // { icon: FileQuestion, label: "FAQ's", href: () => "/faq" },
] as const;

const FLOATING_MATCHUP_ALERT_DURATION_MS = 60 * 1000; // 1 minute

const LeaguePage = () => {
  const { league, leagueMember } = useLeague();
  const { addAlert } = useAlert();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasCheckedRef = useRef(false);
  const hasShownFloatingAlertRef = useRef(false);

  useEffect(() => {
    if (!hasShownFloatingAlertRef.current) {
      hasShownFloatingAlertRef.current = true;
      addAlert({
        message:
          "Week 7 is the floating matchup. Don't forget to set your lineup ahead of time.",
        type: AlertType.INFO,
        duration: FLOATING_MATCHUP_ALERT_DURATION_MS,
      });
    }
  }, [addAlert]);

  useEffect(() => {
    const needsTeamSetup = !leagueMember.team_name || !leagueMember.team_icon;
    
    if (!hasCheckedRef.current) {
      hasCheckedRef.current = true;
      setIsModalOpen(needsTeamSetup);
    } else {
      if (!needsTeamSetup && isModalOpen) {
        setIsModalOpen(false);
      }
    }
  }, [leagueMember.team_name, leagueMember.team_icon, isModalOpen]);

  const isDismissible = !!(leagueMember.team_name && leagueMember.team_icon);

  return (
    <>
      <div className="league-page min-h-screen bg-gradient-to-br from-base-200 to-base-300">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-6 justify-center items-start">
            {/* Left Sidebar Column */}
            <div className="flex flex-col gap-4">
              <MyTeamCard />

              {/* Quick Links */}
              <div className="card w-full lg:w-80 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-1 h-8 bg-accent rounded-full"></div>
                    <h2 className="card-title text-lg font-semibold">Quick Links</h2>
                  </div>
                  <div className="divider my-1"></div>
                  <nav className="flex flex-col gap-1">
                    {QUICK_LINKS.map(({ icon: Icon, label, href }) => (
                      <Link
                        key={label}
                        href={href(league.short_code || "")}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base-content hover:bg-base-200 transition-colors no-underline"
                      >
                        <Icon className="size-5 shrink-0 text-base-content/70" aria-hidden />
                        <span className="font-medium">{label}</span>
                      </Link>
                    ))}
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content Column */}
            <div className="flex flex-col gap-4 flex-1">
              <MainLeagueContentCard />

              <RecentActivity />
            </div>

            {/* Right Sidebar Column */}
            <div className="flex flex-col gap-4">
              <div className="sidebar-container card w-full lg:w-80 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-1">
                    <div
                      className="w-1 h-8 rounded-full"
                      style={{ backgroundColor: "var(--color-info)" }}
                    ></div>
                    <h2 className="card-title text-lg font-semibold">League Info</h2>
                  </div>
                  <div className="divider my-1"></div>
                  <div className="space-y-2">
                    <p>
                      <span className="font-medium">League:</span> {league.name}
                    </p>
                    <p>
                      <span className="font-medium">Status:</span>{" "}
                      {league.draft_status === "completed"
                        ? "Draft Complete"
                        : "Draft Pending"}
                    </p>
                    <p>
                      <span className="font-medium">Created:</span>{" "}
                      {league.created_at
                        ? new Date(league.created_at).toLocaleDateString()
                        : "Unknown"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditTeamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        teamName={leagueMember.team_name || ""}
        teamLogo={leagueMember.team_icon || ""}
        leagueId={league.id}
        teamId={(leagueMember as any).id || ""}
        isDismissible={isDismissible}
      />
    </>
  );
};

export default LeaguePage;
