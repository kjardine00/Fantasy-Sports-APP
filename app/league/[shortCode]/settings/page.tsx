"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useLeague } from "../LeagueContext";
import {
  PageContainer,
  PageHeader,
} from "@/app/components/Layout";
import BasicSettings from "./components/BasicSettings";
import DraftSettings from "./components/DraftSettings";
import SettingsPageActions from "./components/SettingsPageActions";
import { useSettingsState } from "./hooks/useSettingsState";
import { getDraftByLeagueIDAction } from "@/lib/server_actions/draft_actions";
import { Draft } from "@/lib/types";

const SettingsPage = () => {
  const { league, isCommissioner } = useLeague();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [shouldOpenScheduleModal, setShouldOpenScheduleModal] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftLoading, setDraftLoading] = useState(true);
  
  // Check for query parameter on mount
  useEffect(() => {
    const shouldScheduleDraft = searchParams.get("scheduleDraft") === "true";
    if (shouldScheduleDraft) {
      setShouldOpenScheduleModal(true);
      // Clean up URL by removing query parameter
      router.replace(`/league/${league.short_code || ""}/settings`, { scroll: false });
    }
  }, [searchParams, router, league.short_code]);

  const {
    isLoading,
    isEditing,
    settings,
    handleEdit,
    handleSave,
    handleCancel,
    handleInputChange,
    saveDraftSettings,
  } = useSettingsState({
    leagueId: league.id,
    leagueShortCode: league.short_code || "",
    joinedMembers: league.joined_members,
    defaultSettings: {
      leagueName: league.name,
      numberOfTeams: league.number_of_teams ?? 10,
      isPublic: league.is_public ?? false,
      draftType: "snake",
      scheduledStart: "",
      timePerPick: 90,
      rosterSize: league.roster_size ?? 10,
      totalStartingPlayers: league.starting_players ?? 6,
      allowDuplicatePicks: false,
      numberOfDuplicates: 0,
      useChemistry: false,
      chemistryMultiplier: 1.5,
      useBigPlays: false,
      bigPlaysMultiplier: 2,
    },
  });

  // Fetch draft data to check if draft has started
  useEffect(() => {
    const fetchDraft = async () => {
      if (!league.id) return;

      try {
        const result = await getDraftByLeagueIDAction(league.id);
        if (result.data) {
          setDraft(result.data);
        }
      } catch (error) {
        console.error("Error fetching draft:", error);
      } finally {
        setDraftLoading(false);
      }
    };
    fetchDraft();
  }, [league.id]);

  // Check if editing should be disabled
  const isDraftActive = draft?.status === "in_progress";
  const isDraftCompleted = league.draft_status === "completed";
  const isEditingDisabled = isDraftActive || isDraftCompleted;
  const canEdit = isEditing && !isEditingDisabled;

  // Auto-enable edit mode when coming from draft card (only if editing is allowed)
  useEffect(() => {
    if (shouldOpenScheduleModal && !isLoading && !isEditing && !isEditingDisabled && !draftLoading) {
      handleEdit();
    }
  }, [shouldOpenScheduleModal, isLoading, isEditing, isEditingDisabled, draftLoading, handleEdit]);

  // Prevent entering edit mode if draft is active/completed
  const handleEditWithCheck = () => {
    if (isEditingDisabled) {
      return;
    }
    handleEdit();
  };

  if (isLoading || draftLoading) {
    return <PageContainer isLoading />;
  }

  return (
    <PageContainer>
      <PageHeader
        title="League Settings"
        breadcrumb={{
          label: `${league.name} page`,
          href: `/league/${league.short_code || ""}`,
        }}
        actions={
          <SettingsPageActions
            isEditing={isEditing}
            isCommissioner={isCommissioner}
            isEditingDisabled={isEditingDisabled}
            onEdit={handleEditWithCheck}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        }
      />
      <BasicSettings
        settings={settings}
        isEditing={canEdit}
        onInputChange={handleInputChange}
        joinedMembers={league.joined_members}
      />
      <DraftSettings
        settings={settings}
        isEditing={canEdit}
        isCommissioner={isCommissioner}
        onInputChange={handleInputChange}
        onSaveDraftSettings={saveDraftSettings}
        autoOpenScheduleModal={shouldOpenScheduleModal}
        onModalOpened={() => setShouldOpenScheduleModal(false)}
      />
      {/* <ScoringSettings
        settings={settings}
        isEditing={isEditing}
        onInputChange={handleInputChange}
      /> */}
    </PageContainer>
  );
};

export default SettingsPage;
