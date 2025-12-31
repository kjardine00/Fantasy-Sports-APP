"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageContainer, PageHeader } from "@/app/components/Layout";
import { useAlert } from "@/app/components/Alert/AlertContext";
import { AlertType } from "@/lib/types/alert_types";
import { League } from "@/lib/types";
import LeaguesList from "./components/LeaguesList";
import WorkInProgressModal from "@/app/components/WorkInProgressModal";

// Placeholder data
const PLACEHOLDER_LEAGUES: (League & {
  currentMembers: number;
  draftDate?: string;
})[] = [
  {
    id: "1",
    name: "Spring Baseball League",
    owner_id: "owner1",
    draft_completed: false,
    short_code: "SPRING",
    is_public: true,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: null,
    currentMembers: 7,
    draftDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    settings: {
      numberOfTeams: 10,
      rosterSize: 10,
      chemistryMultiplier: 1.5,
    },
  },
  {
    id: "2",
    name: "Summer Champions",
    owner_id: "owner2",
    draft_completed: true,
    short_code: "SUMMER",
    is_public: true,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: null,
    currentMembers: 8,
    draftDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    settings: {
      numberOfTeams: 8,
      rosterSize: 12,
      chemistryMultiplier: 2.0,
    },
  },
  {
    id: "3",
    name: "Fantasy All-Stars",
    owner_id: "owner3",
    draft_completed: false,
    short_code: "ALLSTAR",
    is_public: true,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: null,
    currentMembers: 5,
    draftDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    settings: {
      numberOfTeams: 12,
      rosterSize: 15,
      chemistryMultiplier: 1.0,
    },
  },
  {
    id: "4",
    name: "Elite League",
    owner_id: "owner4",
    draft_completed: true,
    short_code: "ELITE",
    is_public: true,
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: null,
    currentMembers: 6,
    draftDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
    settings: {
      numberOfTeams: 6,
      rosterSize: 8,
      chemistryMultiplier: 2.5,
    },
  },
];

const JoinLeaguePage = () => {
  const router = useRouter();
  const { addAlert } = useAlert();
  const [leagues] = useState<League[]>(PLACEHOLDER_LEAGUES);
  const [joiningLeagueId, setJoiningLeagueId] = useState<string | null>(null);
  const [showWarning, setShowWarning] = useState<boolean>(false);

  useEffect(() => {
    // Show warning modal on page load
    setShowWarning(true);
  }, []);

  const handleJoinLeague = async (leagueId: string) => {
    setJoiningLeagueId(leagueId);

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const league = leagues.find((l) => l.id === leagueId);
    if (league) {
      addAlert({
        message: "Successfully joined the league!",
        type: AlertType.SUCCESS,
        duration: 3000,
      });
      router.push(`/league/${league.short_code || ""}`);
    } else {
      addAlert({
        message: "Failed to join league",
        type: AlertType.ERROR,
        duration: 4000,
      });
      setJoiningLeagueId(null);
    }
  };

  return (
    <PageContainer>
      <WorkInProgressModal
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
      />
      <PageHeader
        title="Join a League"
        breadcrumb={{
          label: "Home",
          href: "/",
        }}
      />
      <div className="p-6">
        <LeaguesList
          leagues={leagues}
          joiningLeagueId={joiningLeagueId}
          onJoinLeague={handleJoinLeague}
        />
      </div>
    </PageContainer>
  );
};

export default JoinLeaguePage;
