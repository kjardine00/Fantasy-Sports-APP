"use client";

import React, { useState } from "react";
import { useDev } from "./hooks/useDev";
import type { ApiMatchGameKey } from "./components/types";
import { DevSectionRealTeams } from "./components/DevSectionRealTeams";
import { DevSectionInitialState } from "./components/DevSectionInitialState";
import { DevSectionPullMatches } from "./components/DevSectionPullMatches";
import { DevSectionViewGames } from "./components/DevSectionViewGames";

function formatScheduledDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

const DevPage = () => {
  const {
    players,
    realTeams,
    apiMatches,
    loadingInitial,
    errorInitial,
    getRealTeamNameByApiId,
    loadingMatches,
    matchesError,
    matchesResponse,
    newMatches,
    matchDetailResponses,
    selectedMatchId,
    setSelectedMatchId,
    selectedMatchDetail,
    loadingMatchDetail,
    matchDetailError,
    currentParsedGames,
    rowToPlayerMap,
    handleRowPlayerChange,
    canSubmitGames,
    selectedWeek,
    setSelectedWeek,
    loadingSubmit,
    submitError,
    submitApiMatch,
    submitModalOpen,
    setSubmitModalOpen,
    setSubmitError,
    pullMatches,
  } = useDev();

  const [activeGameKey, setActiveGameKey] = useState<ApiMatchGameKey>("game1");

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 w-full">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-semibold">Data import (dev)</h1>
        <DevSectionRealTeams realTeamsCount={realTeams.length} />
        <DevSectionInitialState
          loadingInitial={loadingInitial}
          errorInitial={errorInitial}
          playersCount={players.length}
          realTeamsCount={realTeams.length}
          apiMatchesCount={apiMatches.length}
        />
      </div>

      <DevSectionPullMatches
        loadingMatches={loadingMatches}
        matchesError={matchesError}
        matchesResponseCount={matchesResponse?.length ?? null}
        newMatches={newMatches}
        matchDetailResponses={matchDetailResponses}
        selectedMatchId={selectedMatchId}
        setSelectedMatchId={setSelectedMatchId}
        getRealTeamNameByApiId={getRealTeamNameByApiId}
        pullMatches={pullMatches}
        formatScheduledDate={formatScheduledDate}
      />

      <DevSectionViewGames
        selectedMatchId={selectedMatchId}
        setSelectedMatchId={setSelectedMatchId}
        selectedMatchDetail={selectedMatchDetail}
        realTeams={realTeams}
        loadingMatchDetail={loadingMatchDetail}
        matchDetailError={matchDetailError}
        currentParsedGames={currentParsedGames}
        rowToPlayerMap={rowToPlayerMap}
        handleRowPlayerChange={handleRowPlayerChange}
        canSubmitGames={canSubmitGames}
        selectedWeek={selectedWeek}
        setSelectedWeek={setSelectedWeek}
        loadingSubmit={loadingSubmit}
        submitError={submitError}
        submitApiMatch={submitApiMatch}
        submitModalOpen={submitModalOpen}
        setSubmitModalOpen={setSubmitModalOpen}
        setSubmitError={setSubmitError}
        players={players}
        activeGameKey={activeGameKey}
        setActiveGameKey={setActiveGameKey}
        formatScheduledDate={formatScheduledDate}
      />
    </div>
  );
};

export default DevPage;
