"use client";

import React, { useState, useEffect } from 'react'
import { EnrichedPlayer } from '@/lib/types/player_types'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Type for sortable player items
type SortablePlayer = EnrichedPlayer & { id: string };

// Section boundaries
const PITCHER_SLOTS = 1;
const ACTIVE_SLOTS = 3;

// Helper to get section info for an index
function getSectionInfo(index: number) {
  if (index < PITCHER_SLOTS) {
    return { section: 'pitcher', title: 'Pitcher', sectionIndex: index };
  } else if (index < PITCHER_SLOTS + ACTIVE_SLOTS) {
    return {
      section: 'active',
      title: 'Active Players',
      sectionIndex: index - PITCHER_SLOTS,
    };
  } else {
    return {
      section: 'bench',
      title: 'Bench Players',
      sectionIndex: index - PITCHER_SLOTS - ACTIVE_SLOTS,
    };
  }
}

// Sortable player item component
function SortablePlayerItem({
  player,
  index,
}: {
  player: SortablePlayer;
  index: number;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: player.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const sectionInfo = getSectionInfo(index);

  return (
    <>
      {/* Section header - show before first item in each section */}
      {sectionInfo.sectionIndex === 0 && (
        <div className="font-bold text-lg mt-4 mb-2 first:mt-0">
          {sectionInfo.title}
        </div>
      )}

      {/* Player item */}
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing"
      >
        <div className="flex flex-row items-center gap-2 p-2 bg-base-100 rounded-lg shadow-sm hover:shadow-md transition-shadow">
          <div className="text-sm font-semibold text-base-content/60 w-6">
            {sectionInfo.sectionIndex + 1}
          </div>
          <img
            src={player.character_icon ?? ""}
            alt={player.name}
            className="w-10 h-10 rounded-full"
          />
          <div className="text-base flex-1">{player.name}</div>
        </div>
      </div>
    </>
  );
}

export const SetLineUp = ({
  pitcher,
  activePlayers,
  benchPlayers,
}: {
  pitcher: EnrichedPlayer | null;
  activePlayers: EnrichedPlayer[];
  benchPlayers: EnrichedPlayer[];
}) => {
  // Combine all players into one simple list
  const [allPlayers, setAllPlayers] = useState<SortablePlayer[]>([]);

  // Initialize state from props
  useEffect(() => {
    const players: SortablePlayer[] = [];

    // Add pitcher if exists
    if (pitcher) {
      players.push({ ...pitcher, id: pitcher.id });
    }

    // Add active players
    activePlayers.forEach((player) => {
      players.push({ ...player, id: player.id });
    });

    // Add bench players
    benchPlayers.forEach((player) => {
      players.push({ ...player, id: player.id });
    });

    setAllPlayers(players);
  }, [pitcher, activePlayers, benchPlayers]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeIndex = allPlayers.findIndex((p) => p.id === active.id);
    const overIndex = allPlayers.findIndex((p) => p.id === over.id);

    if (activeIndex === -1 || overIndex === -1 || activeIndex === overIndex) {
      return;
    }

    // Simple reorder
    setAllPlayers((items) => arrayMove(items, activeIndex, overIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={allPlayers.map((p) => p.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {allPlayers.map((player, index) => (
            <SortablePlayerItem
              key={player.id}
              player={player}
              index={index}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};
