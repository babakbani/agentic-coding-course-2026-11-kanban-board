"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { clsx } from "clsx";
import * as api from "@/lib/api";
import { useNow } from "@/hooks/useNow";
import { useBoardStore, filterColumns } from "@/store/boardStore";
import { dueInfo, formatAlarm } from "@/lib/dates";

/**
 * The strip along the bottom of every page: whether the API is reachable,
 * a summary of the open board, and the current date and time.
 */
export function StatusBar() {
  const now = useNow();
  const pathname = usePathname();
  const board = useBoardStore((s) => s.board);
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const activeLabelIds = useBoardStore((s) => s.activeLabelIds);

  const health = useQuery({
    queryKey: ["health"],
    queryFn: api.getHealth,
    refetchInterval: 15_000,
    retry: false,
  });

  // Only describe the board when its page is the one open; the store keeps
  // the last board after you go back to the dashboard.
  const onBoardId = pathname.startsWith("/board/") ? pathname.split("/")[2] : null;
  const openBoard = board && board.id === onBoardId ? board : null;

  // The clock ticks every second, but the summary only needs the minute:
  // recompute when the board, the filters or the minute changes.
  const minute = now === null ? null : Math.floor(now / 60_000);
  const summary = useMemo(() => {
    if (!openBoard || minute === null) return null;
    const date = new Date(minute * 60_000);
    const cards = openBoard.columns.flatMap((c) => c.cards);
    const shown = filterColumns(openBoard, searchQuery, activeLabelIds)
      .reduce((n, c) => n + c.cards.length, 0);
    let overdue = 0;
    let dueToday = 0;
    for (const card of cards) {
      if (!card.dueDate) continue;
      const info = dueInfo(card.dueDate, date);
      if (info.overdue) overdue += 1;
      if (info.today) dueToday += 1;
    }
    const upcoming = cards
      .map((c) => c.alarmAt)
      .filter((a): a is string => !!a && Date.parse(a) > date.getTime())
      .sort((a, b) => Date.parse(a) - Date.parse(b))[0];
    return { title: openBoard.title, total: cards.length, shown, overdue, dueToday, upcoming, date };
  }, [openBoard, searchQuery, activeLabelIds, minute]);

  const clock = now === null ? null : new Date(now);

  return (
    <footer
      className="flex h-8 flex-shrink-0 items-center gap-4 border-t border-gray-200 bg-white px-4 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400"
      aria-label="Status bar"
    >
      {/* API status */}
      <span className="flex items-center gap-1.5" title="Backend at /health, checked every 15 s">
        <span
          className={clsx(
            "h-2 w-2 rounded-full",
            health.isSuccess ? "bg-green-500" : health.isError ? "bg-red-500" : "bg-gray-400"
          )}
        />
        {health.isSuccess ? "API connected" : health.isError ? "API offline" : "Checking API…"}
      </span>

      <span className="h-4 w-px bg-gray-200 dark:bg-gray-700" aria-hidden="true" />

      {/* Board summary */}
      <span className="min-w-0 flex-1 truncate">
        {summary ? (
          <>
            <span className="font-medium text-gray-800 dark:text-gray-200">{summary.title}</span>
            {" · "}
            {summary.shown === summary.total
              ? `${summary.total} card${summary.total === 1 ? "" : "s"}`
              : `showing ${summary.shown} of ${summary.total} cards`}
            {summary.overdue > 0 && (
              <span className="text-red-600 dark:text-red-400"> · {summary.overdue} overdue</span>
            )}
            {summary.dueToday > 0 && <> · {summary.dueToday} due today</>}
            {summary.upcoming && <> · ⏰ next alarm {formatAlarm(summary.upcoming, summary.date)}</>}
          </>
        ) : pathname === "/" ? (
          "Dashboard"
        ) : null}
      </span>

      {/* Date and time */}
      <time
        className="flex-shrink-0 tabular-nums"
        dateTime={clock?.toISOString()}
        suppressHydrationWarning
      >
        {clock
          ? `${clock.toLocaleDateString(undefined, {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}  ${clock.toLocaleTimeString()}`
          : " "}
      </time>
    </footer>
  );
}
