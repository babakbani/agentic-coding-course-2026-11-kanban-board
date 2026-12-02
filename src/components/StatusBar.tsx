"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { clsx } from "clsx";
import * as api from "@/lib/api";
import { useNow, useNowMinute } from "@/hooks/useNow";
import { useBoardStore, filterColumns } from "@/store/boardStore";
import { buildAgenda } from "@/lib/cardStatus";
import type { Agenda, AgendaItem } from "@/lib/cardStatus";

/**
 * The strip along the bottom of every page: whether the API is reachable,
 * a summary of the open board with its Upcoming list, and the date and time.
 */
export function StatusBar() {
  const now = useNow();
  const minute = useNowMinute();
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

  // The clock ticks every second; the summary only needs the minute.
  const summary = useMemo(() => {
    if (!openBoard || minute === null) return null;
    const total = openBoard.columns.reduce((n, c) => n + c.cards.length, 0);
    const shown = filterColumns(openBoard, searchQuery, activeLabelIds)
      .reduce((n, c) => n + c.cards.length, 0);
    return { title: openBoard.title, total, shown, agenda: buildAgenda(openBoard, minute) };
  }, [openBoard, searchQuery, activeLabelIds, minute]);

  const clock = now === null ? null : new Date(now);

  return (
    <footer
      className="relative flex h-8 flex-shrink-0 items-center gap-4 border-t border-gray-200 bg-white px-4 text-xs text-gray-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-400"
      aria-label="Status bar"
    >
      {/* API status */}
      <span className="flex flex-shrink-0 items-center gap-1.5" title="Backend at /health, checked every 15 s">
        <span
          className={clsx(
            "h-2 w-2 rounded-full",
            health.isSuccess ? "bg-green-500" : health.isError ? "bg-red-500" : "bg-gray-400"
          )}
        />
        {health.isSuccess ? "API connected" : health.isError ? "API offline" : "Checking API…"}
      </span>

      <span className="h-4 w-px flex-shrink-0 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />

      {/* Board summary */}
      <span className="min-w-0 flex-1 truncate">
        {summary ? (
          <>
            <span className="font-medium text-gray-800 dark:text-gray-200">{summary.title}</span>
            {" · "}
            {summary.shown === summary.total
              ? `${summary.total} card${summary.total === 1 ? "" : "s"}`
              : `showing ${summary.shown} of ${summary.total} cards`}
            {summary.agenda.overdue.length > 0 && (
              <span className="text-red-600 dark:text-red-400"> · {summary.agenda.overdue.length} overdue</span>
            )}
            {summary.agenda.dueToday.length > 0 && (
              <span className="text-amber-700 dark:text-amber-400"> · {summary.agenda.dueToday.length} due today</span>
            )}
          </>
        ) : pathname === "/" ? (
          "Dashboard"
        ) : null}
      </span>

      {summary && <UpcomingButton agenda={summary.agenda} />}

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

function UpcomingButton({ agenda }: { agenda: Agenda }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const urgent = agenda.overdue.length + agenda.ringing.length > 0;
  const soonCount = agenda.dueToday.length + agenda.dueSoon.length + agenda.alarms.length;

  return (
    <div className="relative flex-shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-1.5 rounded px-1.5 py-0.5 hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Upcoming
        {agenda.total > 0 && (
          <span
            className={clsx(
              "min-w-[1.25rem] rounded-full px-1.5 text-center font-semibold",
              urgent
                ? "bg-red-500 text-white"
                : soonCount > 0
                  ? "bg-amber-400 text-amber-950"
                  : "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
            )}
          >
            {agenda.total}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Upcoming"
          className="absolute bottom-full right-0 z-40 mb-2 max-h-[60vh] w-80 overflow-y-auto rounded-xl border border-gray-200 bg-white p-3 text-sm shadow-xl dark:border-gray-700 dark:bg-gray-900"
        >
          {agenda.total === 0 ? (
            <p className="py-2 text-center text-gray-500 dark:text-gray-400">
              Nothing due soon and no alarms set.
            </p>
          ) : (
            <div className="space-y-3">
              <AgendaSection title="Alarm ringing" tone="red" items={agenda.ringing} />
              <AgendaSection title="Overdue" tone="red" items={agenda.overdue} />
              <AgendaSection title="Due today" tone="amber" items={agenda.dueToday} />
              <AgendaSection title="Due in the next 2 days" tone="amber" items={agenda.dueSoon} />
              <AgendaSection title="Upcoming alarms" tone="accent" items={agenda.alarms} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const TONES = {
  red: "text-red-600 dark:text-red-400",
  amber: "text-amber-700 dark:text-amber-400",
  accent: "text-blue-700 dark:text-blue-300",
};

function AgendaSection({
  title,
  tone,
  items,
}: {
  title: string;
  tone: keyof typeof TONES;
  items: AgendaItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className={clsx("mb-1 text-xs font-semibold uppercase tracking-wide", TONES[tone])}>
        {title} · {items.length}
      </h3>
      <ul className="space-y-1">
        {items.map(({ card, columnTitle, label }) => (
          <li key={`${title}-${card.id}`} className="flex items-baseline gap-2">
            <span className="min-w-0 flex-1 truncate text-gray-900 dark:text-gray-100">
              {card.emoji && <span className="mr-1">{card.emoji}</span>}
              {card.title}
              <span className="ml-1 text-xs text-gray-400">in {columnTitle}</span>
            </span>
            <span className={clsx("flex-shrink-0 text-xs font-medium", TONES[tone])}>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
