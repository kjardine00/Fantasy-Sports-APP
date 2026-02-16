"use client";

import React, { useState, useEffect } from "react";
import { useDraft } from "../../context/DraftContext";
import { reorderQueueItemsAction, makeDraftPickAction, removeFromQueueAction } from "@/lib/server_actions/draft_actions";
import ButtonDefault from "@/app/components/Default/ButtonDefault";
import { SortableList } from "@/app/components/Sortable/SortableList";
import { SortableItem } from "@/app/components/Sortable/SortableItem";
import { QueueItemWithPlayer } from "../../context/DraftContext";

// Type for queue items with required ID (needed for SortableList)
type QueueItemWithRequiredId = QueueItemWithPlayer & { id: string };

// Drag handle component with 6 dots in a 2x3 pattern
const DragHandle = ({ attributes, listeners }: { attributes: any; listeners: any }) => {
  return (
    <div
      {...attributes}
      {...listeners}
      className="cursor-grab active:cursor-grabbing flex flex-col gap-0.5 p-1 opacity-50 hover:opacity-100 transition-opacity"
      aria-label="Drag to reorder"
    >
      {/* 2 columns, 3 rows = 6 dots */}
      <div className="flex gap-0.5">
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
      </div>
      <div className="flex gap-0.5">
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
      </div>
      <div className="flex gap-0.5">
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
        <div className="w-1 h-1 rounded-full bg-base-content"></div>
      </div>
    </div>
  );
};

const PickQueue = () => {
  const { myQueue, draft, refreshMyQueue, currentUserId } = useDraft();
  const [items, setItems] = useState<QueueItemWithRequiredId[]>([]);
  const [isReordering, setIsReordering] = useState(false);
  const [pickingPlayerId, setPickingPlayerId] = useState<string | null>(null);
  const [deletingPlayerId, setDeletingPlayerId] = useState<string | null>(null);

  // Sync local state with context when myQueue changes
  // Filter out items without IDs since SortableList requires them
  useEffect(() => {
    if (myQueue) {
      const itemsWithIds = myQueue.filter((item): item is QueueItemWithRequiredId => 
        !!item.id
      );
      setItems(itemsWithIds);
    }
  }, [myQueue]);

  const handleReorder = async (newItems: QueueItemWithRequiredId[]) => {
    if (!draft?.id) {
      console.error("No draft ID available");
      return;
    }

    // Capture current order for correct revert on error (avoids stale closure)
    const previousItems = items;
    setIsReordering(true);
    setItems(newItems);

    const rankUpdates = newItems.map((item, index) => ({
      queueId: item.id,
      newRank: index + 1, // rank is 1-indexed
    }));

    try {
      const result = await reorderQueueItemsAction(rankUpdates);

      if (result.error) {
        console.error("Failed to reorder queue:", result.error);
        setItems(previousItems);
      } else {
        await refreshMyQueue();
      }
    } catch (error) {
      console.error("Error reordering queue:", error);
      setItems(previousItems);
    } finally {
      setIsReordering(false);
    }
  };

  const isOnTheClock = draft?.current_user_id === currentUserId;

  const handlePickPlayer = async (playerId: string) => {
    if (!draft?.id || !playerId) {
      console.error("❌ Missing required data for pick action");
      return;
    }

    setPickingPlayerId(playerId);

    try {
      await makeDraftPickAction(draft.id, playerId);
      console.log("✅ Player picked successfully");
      // Refresh queue after pick (player will be removed from queue by DB triggers)
      await refreshMyQueue();
    } catch (err) {
      console.error("❌ Error picking player:", err);
    } finally {
      setPickingPlayerId(null);
    }
  };

  const handleDeletePlayer = async (playerId: string) => {
    if (!draft?.id || !playerId) {
      console.error("❌ Missing required data for delete action");
      return;
    }

    setDeletingPlayerId(playerId);

    try {
      await removeFromQueueAction(draft.id, playerId);
      console.log("✅ Player removed from queue successfully");
      // Refresh queue after deletion
      await refreshMyQueue();
    } catch (err) {
      console.error("❌ Error removing player from queue:", err);
    } finally {
      setDeletingPlayerId(null);
    }
  };

  return (
    <div>
      <div className="text-lg font-bold mb-4">Pick Queue</div>
      <div className="divider w-full my-2 mx-0"></div>

      <SortableList
        items={items}
        onReorder={handleReorder}
        reorderDisabled={isReordering}
        emptyMessage="Your queue is empty. Add players from the draftable players list."
        renderItem={(queueItem, index) => {
          const player = queueItem.player;
          
          return (
            <SortableItem
              key={queueItem.id}
              id={queueItem.id}
              className="m-0 p-0"
              showDragHandle={false}
              renderDragHandle={({ attributes, listeners }) => (
                <div className="flex flex-row items-center gap-2 my-2 mx-0">
                  <div className="flex flex-row items-center gap-2 flex-1">
                    <div className="text-2xl font-bold">{index + 1}</div>
                    <img
                      src={player.character_icon ?? ""}
                      alt={player.name}
                      className="w-10 h-10"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-lg truncate">{player.nickname?.trim() ? player.nickname : player.name}</div>
                      {player.team_name && (
                        <div className="text-xs opacity-70 truncate">{player.team_name}</div>
                      )}
                    </div>
                    <ButtonDefault
                      onClick={() => isOnTheClock 
                        ? handlePickPlayer(queueItem.player_id)
                        : handleDeletePlayer(queueItem.player_id)
                      }
                      className="min-w-16 max-w-32"
                      variant={isOnTheClock ? "primary" : "secondary"}
                      disabled={
                        (isOnTheClock && pickingPlayerId === queueItem.player_id) ||
                        (!isOnTheClock && deletingPlayerId === queueItem.player_id)
                      }
                      aria-label={isOnTheClock ? "Pick" : "Delete"}
                    >
                      {isOnTheClock 
                        ? (pickingPlayerId === queueItem.player_id ? "..." : "Pick")
                        : (deletingPlayerId === queueItem.player_id ? "..." : "Delete")
                      }
                    </ButtonDefault>
                  </div>
                  <DragHandle attributes={attributes} listeners={listeners} />
                </div>
              )}
            >
              {index < items.length - 1 && (
                <div className="divider m-0 p-0"></div>
              )}
            </SortableItem>
          );
        }}
      />
    </div>
  );
};

export default PickQueue;