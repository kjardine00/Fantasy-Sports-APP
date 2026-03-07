"use client";

import React, { useState, useCallback, useEffect } from "react";
import PlayerTable from "./PlayerTable";
import { useDraftablePlayers } from "../../hooks/useDraftablePlayers";
import { useDraft } from "../../context/DraftContext";
import { getCharacterData } from "@/lib/constants/character-data";
import {
  makeDraftPickAction,
  addToQueueAction,
} from "@/lib/server_actions/draft_actions";

const DraftablePlayers = () => {
  const { draftablePlayers, error, isLoading, refresh } = useDraftablePlayers();
  const { draft, currentUserId, leagueId } = useDraft();
  const [pickingPlayerId, setPickingPlayerId] = useState<string | null>(null);
  
  const isOnTheClock = draft?.current_user_id === currentUserId;

  // Refresh draftable players when draft state changes (e.g., when picks are made)
  useEffect(() => {
    if (draft?.id) {
      refresh();
    }
  }, [draft?.current_pick, draft?.id, refresh]);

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

  const playerRows = draftablePlayers
    .map((player) => {
      const characterData = getCharacterData(player.name);
      if (!characterData || !player.id) {
        return null;
      }

      const isPicking = pickingPlayerId === player.id;

      const displayName = player.nickname?.trim() ? player.nickname : player.name;
      return {
        id: player.id, // Add id for stable keys
        name: player.name,
        displayName,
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
        <PlayerTable playerRows={playerRows} />
      </div>
    </div>
  );
};

export default DraftablePlayers;
