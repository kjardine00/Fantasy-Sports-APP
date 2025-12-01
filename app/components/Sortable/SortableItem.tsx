"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface SortableItemProps {
  id: string | number;
  children: React.ReactNode;
  className?: string;
  dragHandleClassName?: string;
  showDragHandle?: boolean;
  // Expose drag handle props for custom drag handles
  renderDragHandle?: (props: { attributes: any; listeners: any }) => React.ReactNode;
}

export function SortableItem({
  id,
  children,
  className = "",
  dragHandleClassName = "cursor-grab active:cursor-grabbing",
  showDragHandle = true,
  renderDragHandle,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={className}>
      {showDragHandle ? (
        // Wrap entire children in drag handle
        <div {...attributes} {...listeners} className={dragHandleClassName}>
          {children}
        </div>
      ) : renderDragHandle ? (
        // Use custom drag handle renderer
        <>
          {renderDragHandle({ attributes, listeners })}
          {children}
        </>
      ) : (
        // No drag handle - children must handle dragging themselves
        children
      )}
    </div>
  );
}