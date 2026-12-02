"use client";

import { useEffect, useMemo, useRef } from "react";
import { useBoardStore } from "@/store/boardStore";
import { useUpdateCard } from "@/hooks/useBoard";
import { useNow } from "@/hooks/useNow";
import { playChime } from "@/lib/chime";
import { formatAlarm } from "@/lib/dates";
import { isAlarmRinging } from "@/lib/cardStatus";
import { Button } from "@/components/ui/Button";

const SNOOZE_MS = 5 * 60 * 1000;

/**
 * Rings card alarms on the open board. An alarm stays ringing (shown here)
 * until it is dismissed (alarm cleared) or snoozed (moved 5 minutes later),
 * so one that came due while the app was closed rings on the next visit.
 */
export function AlarmCenter() {
  const now = useNow();
  const board = useBoardStore((s) => s.board);
  const updateCard = useUpdateCard();

  const ringing = useMemo(() => {
    if (now === null || !board) return [];
    return board.columns
      .flatMap((col) => col.cards)
      .filter((card) => card.alarmAt && isAlarmRinging(card.alarmAt, now));
  }, [board, now]);

  // Chime and notify once per alarm (card + time), not on every tick.
  const announced = useRef(new Set<string>());
  useEffect(() => {
    const fresh = ringing.filter((c) => !announced.current.has(`${c.id}@${c.alarmAt}`));
    if (fresh.length === 0) return;
    fresh.forEach((c) => announced.current.add(`${c.id}@${c.alarmAt}`));

    playChime();
    if ("Notification" in window && Notification.permission === "granted") {
      for (const card of fresh) {
        new Notification(`⏰ ${card.emoji ? card.emoji + " " : ""}${card.title}`, {
          body: `Alarm on board "${board?.title ?? ""}"`,
          tag: card.id,
        });
      }
    }
  }, [ringing, board?.title]);

  // Only the card whose Snooze/Dismiss is in flight is locked, and only that
  // card shows an error if it failed.
  const activeCardId = updateCard.variables?.cardId;
  const busyId = updateCard.isPending ? activeCardId : null;
  const failedId = updateCard.isError ? activeCardId : null;

  // The live region stays mounted even when empty: screen readers announce
  // changes inside an existing region, not a region added with its content.
  return (
    <div
      className="fixed bottom-12 right-4 z-40 flex w-80 flex-col gap-2"
      role="region"
      aria-label="Alarms"
      aria-live="assertive"
    >
      {ringing.map((card) => (
        <div
          key={card.id}
          className="rounded-xl border border-blue-200 bg-white p-4 shadow-xl dark:border-blue-800 dark:bg-gray-900"
        >
          <div className="flex items-start gap-3">
            <span className="animate-bounce text-2xl" aria-hidden="true">⏰</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900 dark:text-gray-100">
                {card.emoji && <span className="mr-1">{card.emoji}</span>}
                {card.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Alarm set for {formatAlarm(card.alarmAt!)}
              </p>
            </div>
          </div>
          {failedId === card.id && (
            <p role="alert" className="mt-2 text-xs text-red-600 dark:text-red-400">
              Couldn&apos;t update the alarm. Try again.
            </p>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={busyId === card.id}
              onClick={() =>
                updateCard.mutate({
                  cardId: card.id,
                  payload: { alarm_at: new Date(Date.now() + SNOOZE_MS).toISOString() },
                })
              }
            >
              Snooze 5 min
            </Button>
            <Button
              size="sm"
              disabled={busyId === card.id}
              onClick={() => updateCard.mutate({ cardId: card.id, payload: { alarm_at: null } })}
            >
              Dismiss
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
