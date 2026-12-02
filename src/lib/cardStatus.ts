// How urgent a card is, from its due date and alarm. Shared by the card
// badges and the status bar's Upcoming list, so they always agree.

import type { Board, Card } from "@/types/board";
import { formatAlarm, localDateISO } from "@/lib/dates";

/** Due dates within this many days after today count as "soon". */
export const DUE_SOON_DAYS = 2;
/** Alarms within this long count as "soon". */
export const ALARM_SOON_MS = 60 * 60 * 1000;

export type DueUrgency = "overdue" | "today" | "soon" | "later";
export type AlarmUrgency = "ringing" | "soon" | "later";

export interface Status<U> {
  urgency: U;
  label: string;
}

function addDays(d: Date, days: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
}

/** `due` is a local calendar day, "YYYY-MM-DD". */
export function dueStatus(due: string, now: Date): Status<DueUrgency> {
  const [y, m, d] = due.split("-").map(Number);
  const dateLabel = new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const today = localDateISO(now);
  if (due < today) return { urgency: "overdue", label: `Overdue · ${dateLabel}` };
  if (due === today) return { urgency: "today", label: "Due today" };
  if (due === localDateISO(addDays(now, 1))) return { urgency: "soon", label: "Due tomorrow" };
  if (due <= localDateISO(addDays(now, DUE_SOON_DAYS))) return { urgency: "soon", label: `Due ${dateLabel}` };
  return { urgency: "later", label: dateLabel };
}

/** True once an alarm's time has come. The one rule for "ringing", used by
 * the card badges, the Upcoming list and AlarmCenter. */
export function isAlarmRinging(alarmAt: string, nowMs: number): boolean {
  return Date.parse(alarmAt) <= nowMs;
}

/** `alarmAt` is an ISO instant. */
export function alarmStatus(alarmAt: string, nowMs: number): Status<AlarmUrgency> {
  if (isAlarmRinging(alarmAt, nowMs)) return { urgency: "ringing", label: "Ringing" };
  const diff = Date.parse(alarmAt) - nowMs;
  if (diff <= ALARM_SOON_MS) {
    return { urgency: "soon", label: `in ${Math.max(1, Math.ceil(diff / 60_000))} min` };
  }
  return { urgency: "later", label: formatAlarm(alarmAt, new Date(nowMs)) };
}

/** The most urgent thing about a card, for its side stripe; null if nothing. */
export function cardAttention(card: Card, nowMs: number): "urgent" | "warning" | null {
  const due = card.dueDate ? dueStatus(card.dueDate, new Date(nowMs)).urgency : null;
  const alarm = card.alarmAt ? alarmStatus(card.alarmAt, nowMs).urgency : null;
  if (due === "overdue" || alarm === "ringing") return "urgent";
  if (due === "today" || alarm === "soon") return "warning";
  return null;
}

export interface AgendaItem {
  card: Card;
  columnTitle: string;
  label: string;
}

export interface Agenda {
  overdue: AgendaItem[];
  dueToday: AgendaItem[];
  dueSoon: AgendaItem[];
  ringing: AgendaItem[];
  /** Alarms still to come, soonest first. */
  alarms: AgendaItem[];
  /** Number of items needing attention now: overdue, due today, ringing. */
  attention: number;
  total: number;
}

/** Everything on the board with a time attached, grouped by urgency. */
export function buildAgenda(board: Board, nowMs: number): Agenda {
  const now = new Date(nowMs);
  const agenda: Agenda = {
    overdue: [], dueToday: [], dueSoon: [], ringing: [], alarms: [], attention: 0, total: 0,
  };

  for (const column of board.columns) {
    for (const card of column.cards) {
      if (card.dueDate) {
        const s = dueStatus(card.dueDate, now);
        const item = { card, columnTitle: column.title, label: s.label };
        if (s.urgency === "overdue") agenda.overdue.push(item);
        else if (s.urgency === "today") agenda.dueToday.push(item);
        else if (s.urgency === "soon") agenda.dueSoon.push(item);
      }
      if (card.alarmAt) {
        const s = alarmStatus(card.alarmAt, nowMs);
        const item = { card, columnTitle: column.title, label: s.label };
        if (s.urgency === "ringing") agenda.ringing.push(item);
        else agenda.alarms.push(item);
      }
    }
  }

  // "YYYY-MM-DD" strings sort correctly as text; equal dates compare as 0.
  const byDue = (a: AgendaItem, b: AgendaItem) => a.card.dueDate!.localeCompare(b.card.dueDate!);
  agenda.overdue.sort(byDue);
  agenda.dueSoon.sort(byDue);
  agenda.alarms.sort((a, b) => Date.parse(a.card.alarmAt!) - Date.parse(b.card.alarmAt!));

  agenda.attention = agenda.overdue.length + agenda.dueToday.length + agenda.ringing.length;
  agenda.total = agenda.attention + agenda.dueSoon.length + agenda.alarms.length;
  return agenda;
}
