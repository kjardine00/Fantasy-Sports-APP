"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useLeague } from "../LeagueContext";
import { SettingsFormState } from "@/lib/types/settings_types";
import {
  PageContainer,
  PageHeader,
} from "@/app/components/Layout";
import BasicSettings from "./components/BasicSettings";
import DraftSettings from "./components/DraftSettings";
import RosterSettings from "./components/RosterSettings";
import ScoringSettings from "./components/ScoringSettings";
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
    defaultSettings: {
      leagueName: league.name,
      numberOfTeams: 10,
      isPublic: false,
      draftType: "snake",
      scheduledStart: "",
      timePerPick: 90,
      rosterSize: 10,
      totalStartingPlayers: 6,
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
  const isDraftActive = draft?.is_active === true;
  const isDraftCompleted = league.draft_completed === true;
  const isEditingDisabled = isDraftActive || isDraftCompleted;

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
      {isEditingDisabled && (
        <div className="alert alert-warning mx-6 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>
            {isDraftActive 
              ? "Settings cannot be edited while the draft is in progress." 
              : "Settings cannot be edited after the draft has been completed."}
          </span>
        </div>
      )}
      <BasicSettings
        settings={settings}
        isEditing={isEditing && !isEditingDisabled}
        onInputChange={handleInputChange}
      />
      <DraftSettings
        settings={settings}
        isEditing={isEditing && !isEditingDisabled}
        isCommissioner={isCommissioner}
        onInputChange={handleInputChange}
        onSaveDraftSettings={saveDraftSettings}
        autoOpenScheduleModal={shouldOpenScheduleModal}
        onModalOpened={() => setShouldOpenScheduleModal(false)}
      />
      <RosterSettings
        settings={settings}
        isEditing={isEditing && !isEditingDisabled}
        onInputChange={handleInputChange}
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
