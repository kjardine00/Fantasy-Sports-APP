"use client";

import React, { useState, useEffect, useRef } from "react";
import { useDraft } from "../../context/DraftContext";
import { reorderQueueItemsAction, autoDraftPickAction, makeDraftPickAction, removeFromQueueAction } from "@/lib/server_actions/draft_actions";
import { usePickQueue } from "../../hooks/usePickQueue";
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
  const { autoPick, setAutoPick } = usePickQueue();
  const [items, setItems] = useState<QueueItemWithRequiredId[]>([]);
  const lastAutopickPickRef = useRef<number | null>(null);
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

  // Trigger autopick when user is on the clock and autopick is enabled
  useEffect(() => {
    if (!draft?.id || !currentUserId) {
      return;
    }

    const isOnTheClock = draft.current_user_id === currentUserId;
    const currentPick = draft.current_pick;

    // Only trigger autopick if:
    // 1. Autopick is enabled
    // 2. User is on the clock
    // 3. We haven't already triggered autopick for this pick number
    if (autoPick && isOnTheClock && currentPick !== lastAutopickPickRef.current) {
      lastAutopickPickRef.current = currentPick;
      
      console.log("🤖 Autopick triggered", {
        draftId: draft.id,
        currentUserId,
        currentPick,
      });

      autoDraftPickAction(draft.id, currentUserId).catch((error) => {
        console.error("❌ Error triggering autopick:", error);
        // Reset the ref so we can retry if needed
        lastAutopickPickRef.current = null;
      });
    }
  }, [autoPick, draft?.current_user_id, draft?.current_pick, draft?.id, currentUserId]);

  // Disable autopick and set it to false when queue is empty
  useEffect(() => {
    if (items.length === 0 && autoPick) {
      setAutoPick(false);
    }
  }, [items.length, autoPick, setAutoPick]);

  const handleReorder = async (newItems: QueueItemWithRequiredId[]) => {
    // Optimistically update UI
    setItems(newItems);

    if (!draft?.id) {
      console.error("No draft ID available");
      return;
    }

    // Create rank updates for all items to avoid unique constraint violations
    const rankUpdates = newItems.map((item, index) => ({
      queueId: item.id,
      newRank: index + 1, // rank is 1-indexed
    }));

    try {
      const result = await reorderQueueItemsAction(rankUpdates);

      if (result.error) {
        console.error("Failed to reorder queue:", result.error);
        // Revert on error
        setItems(items);
      } else {
        // Refresh queue to get updated data from server
        await refreshMyQueue();
      }
    } catch (error) {
      console.error("Error reordering queue:", error);
      // Revert on error
      setItems(items);
    }
  };

  const isQueueEmpty = items.length === 0;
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
      <div className="flex justify-between items-center text-lg font-bold mb-4">
        <div>Pick Queue</div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold">Autopick</div>
          <input
            type="checkbox"
            className="toggle toggle-secondary"
            checked={autoPick}
            onChange={(e) => setAutoPick(e.target.checked)}
            disabled={isQueueEmpty}
          />
        </div>
      </div>
      <div className="divider w-full my-2 mx-0"></div>

      <SortableList
        items={items}
        onReorder={handleReorder}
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
                    <div className="text-lg flex-1">{player.name}</div>
                    <ButtonDefault
                      onClick={() => isOnTheClock 
                        ? handlePickPlayer(queueItem.player_id)
                        : handleDeletePlayer(queueItem.player_id)
                      }
                      className="min-w-16 max-w-32"
                      variant={isOnTheClock ? "accent" : "error"}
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