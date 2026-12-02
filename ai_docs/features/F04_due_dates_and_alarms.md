# F04: Due dates and alarms on cards

**Status:** Implemented (spec written afterwards, to record what was built)
**Created:** 2026-12-02
**Related specs:** F03

## Goal
Each card can have a due date (a calendar day) and an alarm (a date and time). Cards show how urgent they are with coloured badges and a side stripe, and an alarm rings with a chime, an on-screen alert and a browser notification. Users see what needs doing first and get reminded on time.

## User story
As a person tracking tasks on the board, I want to set due dates and alarms on cards so that I can see what is urgent and get reminded at the right moment.

## Current behaviour
Before this feature cards had a due date shown as a plain gray badge, turning red only when overdue. Due dates were read as UTC midnight, so they showed a day early west of UTC. There were no alarms, and nothing flagged a card due today or soon.

## Requirements
**Due dates**
- A due date is a calendar day (`YYYY-MM-DD`), set in the card dialog with a date box, and always compared as a local day.
- The card badge reads "Overdue · Dec 1" (red), "Due today" (amber), "Due tomorrow" or "Due Dec 4" within 2 days (light amber), or just the date later on (gray).

**Alarms**
- An alarm is an instant, stored and returned by the API in UTC (`alarm_at`, e.g. `2026-12-02T14:30:00Z`).
- In the card dialog it is edited as a date box plus a time box (`TimeCombobox`). The time box offers a list in 15-minute steps and also accepts typed times: "3:13pm", "3:13 PM", "3pm", "15:13", "1513", "noon", "midnight".
- A time with no date means today, or tomorrow if that time has already passed. An invalid time shows "Type a time like 3:13 PM or 15:13" and is not saved. "Clear" removes the alarm.
- Setting an alarm unlocks sound and asks for notification permission (browsers only allow both after a click).
- The card badge reads "Ringing" (red, pulsing bell), "in 12 min" within the hour (amber), or the time, e.g. "2:30 PM" or "Dec 3, 2:30 PM" (accent colour).
- When an alarm's time has passed while its board is open, the app plays a three-note chime, shows a browser notification (if allowed), and shows an alert in the bottom right with "Snooze 5 min" and "Dismiss".
- The alert stays until dismissed (clears `alarm_at`) or snoozed (moves it 5 minutes on). An alarm that came due while the app was closed rings on the next visit to that board.
- Each alarm chimes once, not on every clock tick.

**Urgency**
- A stripe on the card's left edge is red for overdue or ringing, amber for due today or an alarm within the hour.
- All urgency rules live in `src/lib/cardStatus.ts` (due soon = within 2 days, alarm soon = within 1 hour) and are shared with the status bar (F03).
- Card badges update once a minute.
- Escape closes an open time list without closing the card dialog.

## Acceptance criteria
- [ ] Setting a due date of today shows an amber "Due today" badge and an amber stripe.
- [ ] A card due yesterday shows a red "Overdue" badge and a red stripe.
- [ ] In a time zone west of UTC (e.g. America/New_York), a due date of 2026-12-05 shows "Dec 5", not "Dec 4".
- [ ] Typing "3:13pm" in the time box with no date and pressing Enter saves an alarm for today at 3:13 PM (or tomorrow if it is later than that).
- [ ] Typing "25:00" shows the red hint and saves nothing.
- [ ] Setting an alarm 2 minutes ahead shows "in 2 min"; when it comes due, the chime plays, the alert appears and the badge says "Ringing".
- [ ] "Snooze 5 min" hides the alert and it rings again 5 minutes later; "Dismiss" removes the alarm from the card.
- [ ] With an open time list in the card dialog, the first Escape closes only the list and the second closes the dialog.
- [ ] `PATCH /api/cards/:id` with `{"alarm_at": "2026-12-02T15:30:00+01:00"}` stores and returns `"2026-12-02T14:30:00Z"`.
- [ ] An existing `kanban.db` from before this feature gets the `emoji` and `alarm_at` columns when the backend starts.

## Affected files
- `backend/models.py`: `Card.due_date` (Date) and `Card.alarm_at` (DateTime, stored as UTC).
- `backend/schemas.py`: `UtcDatetime` converts any offset to UTC; `alarm_at` on card create, update and response.
- `backend/main.py`: `_add_missing_columns()` adds `emoji` and `alarm_at` to older databases.
- `src/types/board.ts`, `src/lib/api.ts`: `alarmAt` and `dueDate` on `Card`; `alarm_at` in update payloads.
- `src/lib/dates.ts`: `localDateISO`, `formatTimeOfDay`, `parseTimeOfDay`, `splitLocal`, `joinLocal`, `formatAlarm`.
- `src/lib/cardStatus.ts`: `dueStatus`, `alarmStatus`, `cardAttention`, `buildAgenda`.
- `src/components/ui/TimeCombobox.tsx`: the time box with its list and typed input.
- `src/components/board/CardModal.tsx`: due date box, alarm date and time, `saveAlarm()`.
- `src/components/board/Card.tsx`: due and alarm badges, side stripe; uses `useNowMinute()`.
- `src/components/board/AlarmCenter.tsx`: rings alarms, chime, notifications, Snooze and Dismiss.
- `src/lib/chime.ts`: `unlockAudio()` and `playChime()` with the Web Audio API.
- `src/hooks/useNow.ts`: `useNow()` and `useNowMinute()`.
- `src/components/ui/Modal.tsx`: ignores an Escape that a control inside already handled.

## Out of scope
- Alarms that ring when the app is closed or a different board is open (needs a server or service worker).
- Repeating alarms.
- More than one alarm per card.
- Choosing the snooze length or the chime sound.

## Tests
- **Level:** unit, integration and end-to-end
- **Runner and location:** none installed yet. Proposed: Vitest in `src/lib/*.test.ts`, pytest in `backend/tests/`, Playwright in `e2e/*.spec.ts` (with the browser clock controlled).
- **Cases:**
  - [ ] Unit: `parseTimeOfDay` returns 913 for "3:13pm", "3:13 PM", "15:13" and "1513"; 0 for "midnight" and "12am"; 720 for "noon" and "12pm".
  - [ ] Unit (error): `parseTimeOfDay` returns `null` for "25:00", "13pm", "3:60" and "abc".
  - [ ] Unit: `splitLocal(joinLocal("2026-12-02", 913))` gives back `{ date: "2026-12-02", minutes: 913 }`.
  - [ ] Unit: `dueStatus` with now = 2026-12-02 gives "overdue" for 2026-12-01, "today" for 2026-12-02, "soon" with "Due tomorrow" for 2026-12-03, "soon" for 2026-12-04 and "later" for 2026-12-05.
  - [ ] Unit (edge): `dueStatus` with the process time zone set to `America/New_York` still labels 2026-12-05 as "Dec 5" (regression test for the old UTC-midnight bug).
  - [ ] Unit: `alarmStatus` gives "ringing" at 0 ms left, "soon" with "in 1 min" at 30 s left, "soon" at 60 min left and "later" at 61 min left.
  - [ ] Unit: `cardAttention` returns "urgent" for an overdue card with a far-off alarm, and "warning" for a card due today.
  - [ ] Integration (pytest): `PATCH /api/cards/{id}` with `alarm_at` "2026-12-02T15:30:00+01:00" returns "2026-12-02T14:30:00Z"; with `null` it clears the alarm.
  - [ ] Integration (edge): starting the app against a database whose `cards` table lacks `alarm_at` adds the column and `GET /api/boards/{id}` works.
  - [ ] E2E: set an alarm 1 minute ahead, advance the clock, the alert appears; "Dismiss" removes it and the card badge disappears.
  - [ ] E2E (edge): with the time list open in the card dialog, Escape closes the list and the dialog stays open.

## Implementation ideas (optional)
Already built as described. Background delivery could later use a service worker with the Notifications API, or a backend job.

## Open questions and dependencies
- F03 shows these urgency rules in the status bar.
- Alarms only ring while their board is open (listed under Known gaps in `CLAUDE.md`).
- No test runner is installed yet.
