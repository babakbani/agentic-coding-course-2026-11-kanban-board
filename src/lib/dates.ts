// Date helpers. Urgency rules (overdue, due soon, alarm soon) are in cardStatus.ts.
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

// ---------------------------------------------------------------------------
// Times of day, as minutes after midnight (0 = 12:00 AM, 1439 = 11:59 PM)
// ---------------------------------------------------------------------------

/** 870 -> "2:30 PM" */
export function formatTimeOfDay(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

/**
 * Parse a typed time; returns minutes after midnight, or null if it isn't a
 * time. Accepts 12-hour ("3:13pm", "3:13 PM", "3pm", "3.13 p.m."), 24-hour
 * ("15:13", "1513", "09:05") and "noon" / "midnight".
 */
export function parseTimeOfDay(text: string): number | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, " ");
  if (t === "noon") return 12 * 60;
  if (t === "midnight") return 0;

  // 12-hour: hour, optional minutes, then am/pm (a.m., p, etc.)
  const twelve = t.match(/^(\d{1,2})(?:[:.](\d{2}))? ?([ap])\.? ?(?:m\.?)?$/);
  if (twelve) {
    const h = Number(twelve[1]);
    const m = twelve[2] ? Number(twelve[2]) : 0;
    if (h < 1 || h > 12 || m > 59) return null;
    return ((h % 12) + (twelve[3] === "p" ? 12 : 0)) * 60 + m;
  }

  // 24-hour: "15:13", "9:05", "15.13", or four digits "1513"
  const twentyFour = t.match(/^(\d{1,2})[:.](\d{2})$/) ?? t.match(/^(\d{2})(\d{2})$/);
  if (twentyFour) {
    const h = Number(twentyFour[1]);
    const m = Number(twentyFour[2]);
    if (h > 23 || m > 59) return null;
    return h * 60 + m;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Alarms: an ISO instant, edited as a local date + local time of day
// ---------------------------------------------------------------------------

/** ISO instant -> local "YYYY-MM-DD" and minutes after midnight. */
export function splitLocal(iso: string): { date: string; minutes: number } {
  const d = new Date(iso);
  return { date: localDateISO(d), minutes: d.getHours() * 60 + d.getMinutes() };
}

/** Local "YYYY-MM-DD" + minutes after midnight -> ISO instant (UTC). */
export function joinLocal(date: string, minutes: number): string {
  const [y, mo, d] = date.split("-").map(Number);
  return new Date(y, mo - 1, d, Math.floor(minutes / 60), minutes % 60).toISOString();
}

/** Short local label for an alarm: "2:30 PM" today, else "Dec 3, 2:30 PM". */
export function formatAlarm(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const time = formatTimeOfDay(d.getHours() * 60 + d.getMinutes());
  if (localDateISO(d) === localDateISO(now)) return time;
  const day = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${day}, ${time}`;
}
