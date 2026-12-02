"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { clsx } from "clsx";
import { CardModal } from "@/components/board/CardModal";
import { useNowMinute } from "@/hooks/useNow";
import { alarmStatus, cardAttention, dueStatus } from "@/lib/cardStatus";
import type { AlarmUrgency, DueUrgency } from "@/lib/cardStatus";
import { CARD_SURFACE } from "@/components/board/boardStyles";
import type { Card as CardType } from "@/types/board";

const DUE_STYLES: Record<DueUrgency, string> = {
  overdue: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  today: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  soon: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
  later: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

const ALARM_STYLES: Record<AlarmUrgency, string> = {
  ringing: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  soon: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  later: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
};

interface CardProps {
  card: CardType;
  isDragOverlay?: boolean;
}

export function Card({ card, isDragOverlay = false }: CardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // Minute resolution: badges like "in 12 min" or "Overdue" update on time
  // without re-rendering every card every second. null before hydration.
  const now = useNowMinute();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging && !isDragOverlay) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[72px] rounded-lg border-2 border-dashed border-blue-300 bg-blue-50 dark:border-blue-700 dark:bg-blue-950/40"
      />
    );
  }

  const labels = card.labels ?? [];
  const due = card.dueDate && now !== null ? dueStatus(card.dueDate, new Date(now)) : null;
  const alarm = card.alarmAt && now !== null ? alarmStatus(card.alarmAt, now) : null;
  const attention = now !== null ? cardAttention(card, now) : null;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={clsx(
          CARD_SURFACE,
          "group relative overflow-hidden p-3 shadow-card cursor-pointer select-none",
          "hover:shadow-card-hover hover:border-gray-300 transition-all dark:hover:border-gray-600",
          isDragOverlay && "rotate-1 shadow-xl opacity-90",
        )}
        onClick={() => {
          if (!isDragOverlay) setIsModalOpen(true);
        }}
        {...attributes}
        {...listeners}
      >
        {/* Side stripe: red for overdue / ringing, amber for due today / alarm within the hour */}
        {attention && (
          <span
            className={clsx(
              "absolute inset-y-0 left-0 w-1",
              attention === "urgent" ? "bg-red-500" : "bg-amber-400"
            )}
            aria-hidden="true"
          />
        )}

        {/* Label chips */}
        {labels.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {labels.map((label) => (
              <span
                key={label.id}
                title={label.name}
                className="inline-block h-2 w-8 rounded-full"
                style={{ backgroundColor: label.color }}
              />
            ))}
          </div>
        )}

        {/* Title */}
        <p className="text-sm font-medium text-gray-900 line-clamp-2 dark:text-gray-100 leading-snug">
          {card.emoji && (
            <span className="mr-1.5" aria-hidden="true">{card.emoji}</span>
          )}
          {card.title}
        </p>

        {/* Footer meta */}
        {(card.dueDate || card.alarmAt || card.assigneeId) && (
          <div className="flex flex-wrap items-center mt-2 gap-1.5">
            {card.dueDate && (
              <span
                className={clsx(
                  "inline-flex items-center gap-1 text-xs font-medium rounded-md px-1.5 py-0.5",
                  DUE_STYLES[due?.urgency ?? "later"]
                )}
                title={`Due ${card.dueDate}`}
              >
                <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {due?.label ?? card.dueDate}
              </span>
            )}

            {card.alarmAt && (
              <span
                className={clsx(
                  "inline-flex items-center gap-1 text-xs font-medium rounded-md px-1.5 py-0.5",
                  ALARM_STYLES[alarm?.urgency ?? "later"]
                )}
                title={`Alarm: ${new Date(card.alarmAt).toLocaleString()}`}
              >
                <svg
                  className={clsx("h-3 w-3", alarm?.urgency === "ringing" && "animate-pulse")}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {alarm?.label ?? "Alarm"}
              </span>
            )}

            {card.assigneeId && (
              <span
                className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-blue-500 text-white text-xs font-medium ml-auto flex-shrink-0"
                title={card.assigneeId}
              >
                {card.assigneeId.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        )}
      </div>

      {isModalOpen && (
        <CardModal
          card={card}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
