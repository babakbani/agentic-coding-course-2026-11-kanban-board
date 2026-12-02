// Date helpers shared by cards, the alarm centre and the status bar.
//
// Two kinds of time are in play:
// - due dates are calendar days ("YYYY-MM-DD") with no time zone. They must be
//   read as *local* days: `new Date("2026-12-02")` is UTC midnight, which shows
//   as the previous day west of UTC.
// - alarms are instants (ISO 8601 in UTC from the API), shown in local time.

const pad = (n: number) => String(n).padStart(2, "0");

/** Today's local date as "YYYY-MM-DD", comparable with due dates as strings. */
export function localDateISO(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface DueInfo {
  label: string;
  overdue: boolean;
  today: boolean;
}

export function dueInfo(due: string, now: Date = new Date()): DueInfo {
  const [y, m, d] = due.split("-").map(Number);
  const label = new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const today = localDateISO(now);
  return { label, overdue: due < today, today: due === today };
}

/** ISO instant -> "YYYY-MM-DDTHH:mm" in local time, for <input type="datetime-local">. */
export function toLocalInputValue(iso: string): string {
  const d = new Date(iso);
  return `${localDateISO(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "YYYY-MM-DDTHH:mm" (local, from datetime-local) -> ISO instant in UTC. */
export function fromLocalInputValue(value: string): string {
  // A date-time string without an offset is parsed as local time.
  return new Date(value).toISOString();
}

/** Short local label for an alarm: "14:30" today, else "Dec 3, 14:30". */
export function formatAlarm(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (localDateISO(d) === localDateISO(now)) return time;
  const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${day}, ${time}`;
}
