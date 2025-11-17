"use client";

import React, { useState, useCallback } from "react";
import PlayerTable from "./PlayerTable";
import { useDraftablePlayers } from "../../hooks/useDraftablePlayers";
import { useDraft } from "../../context/DraftContext";
import { useDraftChannel } from "../../hooks/useDraftChannel";
import { getCharacterData } from "@/lib/character-data";
import {
  makeDraftPickAction,
  addToQueueAction,
} from "@/lib/server_actions/draft_actions";

const DraftablePlayers = () => {
  const { draftablePlayers, error, isLoading, refresh } = useDraftablePlayers();
  const { draft, currentUserId, leagueId } = useDraft();
  const [pickingPlayerId, setPickingPlayerId] = useState<string | null>(null);
  
  // Filter state
  const [teamFilter, setTeamFilter] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("");

  const isOnTheClock = draft?.current_user_id === currentUserId;

  // Set up the broadcast listener to refresh when other users make picks
  const handlePickMade = useCallback(() => {
    refresh();
  }, [refresh]);
  
  useDraftChannel(handlePickMade);

  const handlePlayerAction = async (playerId: string) => {
    if (!draft?.id || !leagueId || !playerId) {
      console.error("❌ Missing required data for player action");
      return;
    }

    setPickingPlayerId(playerId);

    try {
      if (isOnTheClock) {
        await makeDraftPickAction(draft.id, playerId);
        console.log("✅ Player picked successfully");
        await refresh();
      } else {
        await addToQueueAction(draft.id, leagueId, playerId);
        console.log("✅ Player queued successfully");
      }
    } catch (err) {
      console.error("❌ Error in player action:", err);
    } finally {
      setPickingPlayerId(null);
    }
  };

  // Loading/Error states - only show loading when we have no data yet
  if (error) {
    return <div className="text-error">Error: {error}</div>;
  }

  // Only show loading spinner on initial load, not during refresh
  if (isLoading && draftablePlayers.length === 0) {
    return <div>Loading players...</div>;
  }

  // Get unique teams and types for filter dropdowns
  const uniqueTeams = Array.from(
    new Set(
      draftablePlayers
        .map((p) => p.team_name)
        .filter((name): name is string => Boolean(name))
    )
  ).sort();

  const uniqueTypes = Array.from(
    new Set(
      draftablePlayers
        .map((p) => {
          const characterData = getCharacterData(p.name);
          return characterData?.character_class;
        })
        .filter((type): type is 0 | 1 | 2 | 3 => type !== undefined)
        .map((type) => {
          const typeMap: Record<number, string> = {
            0: "Balance",
            1: "Technique",
            2: "Speed",
            3: "Power",
          };
          return typeMap[type] || "Unknown";
        })
    )
  ).sort();

  // Filter and map players
  const playerRows = draftablePlayers
    .filter((player) => {
      // Team filter
      if (teamFilter && player.team_name !== teamFilter) {
        return false;
      }
      
      // Type filter
      if (typeFilter) {
        const characterData = getCharacterData(player.name);
        const typeMap: Record<number, string> = {
          0: "Balance",
          1: "Technique",
          2: "Speed",
          3: "Power",
        };
        const playerType = characterData?.character_class !== undefined
          ? typeMap[characterData.character_class] || "Unknown"
          : "Unknown";
        if (playerType !== typeFilter) {
          return false;
        }
      }
      
      return true;
    })
    .map((player) => {
      const characterData = getCharacterData(player.name);
      if (!characterData || !player.id) {
        return null;
      }

      const isPicking = pickingPlayerId === player.id;

      return {
        id: player.id, // Add id for stable keys
        name: player.name,
        team: player.team_name || '',
        type: String(characterData.character_class),
        bat: String(characterData.batting_stat_bar),
        pitch: String(characterData.pitching_stat_bar),
        field: String(characterData.fielding_stat_bar),
        run: String(characterData.running_stat_bar),
        chem: [],
        onTheClock: isOnTheClock,
        buttonSubmit: () => handlePlayerAction(player.id!),
        isPicking,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (playerRows.length === 0) {
    return <div>No player rows found</div>;
  }

  return (
    <div>
      <div>
        <PlayerTable 
          playerRows={playerRows}
          uniqueTeams={uniqueTeams}
          uniqueTypes={uniqueTypes}
          teamFilter={teamFilter}
          typeFilter={typeFilter}
          onTeamFilterChange={setTeamFilter}
          onTypeFilterChange={setTypeFilter}
        />
      </div>
    </div>
  );
};

export default DraftablePlayers;
