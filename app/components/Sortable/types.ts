import React from "react";

export interface SortableItem {
  id: string | number;
  [key: string]: any;
}

export interface SortableListProps<T extends { id: string | number }> {
  items: T[];
  onReorder: (newItems: T[]) => void | Promise<void>;
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyMessage?: string;
  strategy?: 'vertical' | 'horizontal'; // Made optional and removed 'grid' for now
  className?: string;
  /** When true, drag-end is ignored so only one reorder runs at a time. */
  reorderDisabled?: boolean;
}