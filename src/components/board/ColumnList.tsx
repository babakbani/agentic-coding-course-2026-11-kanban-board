"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Column } from "@/components/board/Column";
import { Card } from "@/components/board/Card";
import { Button } from "@/components/ui/Button";
import { useDragAndDrop } from "@/hooks/useDragAndDrop";
import { useCreateColumn } from "@/hooks/useBoard";
import { filterColumns, useBoardStore } from "@/store/boardStore";

interface ColumnListProps {
  boardId: string;
}

export function ColumnList({ boardId }: ColumnListProps) {
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState("");
  const createColumn = useCreateColumn(boardId);
  const board = useBoardStore((s) => s.board);
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const activeLabelIds = useBoardStore((s) => s.activeLabelIds);
  const filteredColumns = useMemo(
    () => filterColumns(board, searchQuery, activeLabelIds),
    [board, searchQuery, activeLabelIds]
  );

  const {
    sensors,
    activeItem,
    onDragStart,
    onDragOver,
    onDragEnd,
    onDragCancel,
  } = useDragAndDrop();

  function handleAddColumn() {
    const trimmed = newColumnTitle.trim();
    if (!trimmed) return;

    // No colour: the column's accent bar follows the colour scheme, like the
    // default columns. (A colour stored on a column overrides the scheme.)
    createColumn.mutate(
      { title: trimmed },
      {
        onSuccess: () => {
          setNewColumnTitle("");
          setIsAddingColumn(false);
        },
      }
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
      measuring={{
        droppable: { strategy: MeasuringStrategy.Always },
      }}
    >
      <div className="flex h-full gap-4 px-6 pb-6 overflow-x-auto items-start pt-4">
        <SortableContext
          items={filteredColumns.map((c) => c.id)}
          strategy={horizontalListSortingStrategy}
        >
          {filteredColumns.map((column) => (
            <Column key={column.id} column={column} />
          ))}
        </SortableContext>

        {/* Add column */}
        <div className="w-72 flex-shrink-0">
          {isAddingColumn ? (
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 dark:bg-gray-900 dark:border-gray-800 space-y-3">
              <input
                type="text"
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddColumn();
                  if (e.key === "Escape") {
                    setIsAddingColumn(false);
                    setNewColumnTitle("");
                  }
                }}
                placeholder="Column title..."
                autoFocus
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleAddColumn}
                  disabled={!newColumnTitle.trim() || createColumn.isPending}
                >
                  Add column
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsAddingColumn(false);
                    setNewColumnTitle("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAddingColumn(true)}
              className="flex w-full items-center gap-2 rounded-xl border-2 border-dashed border-white/50 px-4 py-3 text-sm font-medium text-white/90 hover:border-white hover:text-white hover:bg-white/10 transition-colors dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-500 dark:hover:text-blue-300 dark:hover:bg-gray-800"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add column
            </button>
          )}
        </div>
      </div>

      {/* Drag overlays */}
      <DragOverlay dropAnimation={{ duration: 200, easing: "ease" }}>
        {activeItem?.type === "card" && (
          <Card card={activeItem.card} isDragOverlay />
        )}
        {activeItem?.type === "column" && (
          <Column column={activeItem.column} isDragOverlay />
        )}
      </DragOverlay>
    </DndContext>
  );
}
