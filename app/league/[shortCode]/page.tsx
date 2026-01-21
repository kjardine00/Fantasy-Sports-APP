"use client";

import React, { useState, useEffect, useRef } from "react";
import { useLeague } from "./LeagueContext";
import MyTeamCard from "../components/MyTeamCard";
import MainLeagueContentCard from "../components/MainLeagueContentCard";
import EditTeamModal from "./team/[teamId]/components/EditTeamModal";

const LeaguePage = () => {
  const { league, leagueMember } = useLeague();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const hasCheckedRef = useRef(false);

  // Check if team name or icon is missing and auto-open modal
  // Only check once on mount, and close modal if team data exists
  useEffect(() => {
    const needsTeamSetup = !leagueMember.team_name || !leagueMember.team_icon;
    
    if (!hasCheckedRef.current) {
      // First check - only open if needed
      hasCheckedRef.current = true;
      setIsModalOpen(needsTeamSetup);
    } else {
      // Subsequent checks - close modal if team data now exists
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

              {/* <QuickLinksCard /> */}
              <div className="card w-full lg:w-80 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-1 h-8 bg-gradient-to-b from-primary to-secondary rounded-full"></div>
                    <h2 className="card-title text-lg font-semibold">Quick Links</h2>
                  </div>
                  <div className="divider"></div>
                  <p className="text-sm text-base-content/70">
                    Rules, FAQs, League Settings(if admin then can edit) Home Page
                  </p>
                </div>
              </div>
            </div>

            {/* Main Content Column */}
            <div className="flex flex-col gap-4 flex-1">
              <MainLeagueContentCard />

              {/* <LeagueLog /> */}
              <div className="card w-full bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-1 h-8 bg-gradient-to-b from-primary to-secondary rounded-full"></div>
                    <h2 className="card-title text-lg font-semibold">Recent Activity</h2>
                  </div>
                  <div className="divider"></div>
                  <p className="text-base-content/70">
                    Log of recent actions taken in the league
                  </p>
                </div>
              </div>
            </div>

            {/* Right Sidebar Column */}
            <div className="flex flex-col gap-4">
              <div className="sidebar-container card w-full lg:w-80 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-1 h-8 bg-gradient-to-b from-primary to-secondary rounded-full"></div>
                    <h2 className="card-title text-lg font-semibold">League Info</h2>
                  </div>
                  <div className="divider"></div>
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
