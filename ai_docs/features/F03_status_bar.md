# F03: Status bar

**Status:** Implemented (spec written afterwards, to record what was built)
**Created:** 2026-12-02
**Related specs:** F04

## Goal
A thin bar along the bottom of every page shows whether the backend is reachable, a summary of the open board, an Upcoming list of what needs attention, and the current date and time. Users see the state of the app and their deadlines at a glance.

## User story
As a person working on a board, I want a status line that tells me if the app is connected and what is due soon so that I do not miss deadlines or lose work to a stopped backend.

## Current behaviour
Before this feature there was no status line. If the backend was down, the user only found out when an action failed. Nothing summed up the board's cards or deadlines.

## Requirements
- The bar is shown at the bottom of every page (dashboard and boards) and never scrolls away.
- **API status:** a dot and text: green "API connected", red "API offline", gray "Checking API…". It calls `GET /health` every 15 seconds.
- **Board summary** (only while a board page is open): board title and card count, e.g. "12 cards", or "showing 3 of 12 cards" when search or label filters hide some. It adds "· N overdue" in red and "· N due today" in amber when there are any.
- On the dashboard the summary says "Dashboard".
- **Upcoming button** (board pages only): opens a list grouped as Alarm ringing, Overdue, Due today, Due in the next 2 days, Upcoming alarms. Each item shows the card's emoji, title, column and a label such as "Due tomorrow" or "in 12 min". The button's count badge is red if anything is overdue or ringing, amber if anything is due soon, gray otherwise. With nothing to show it says "Nothing due soon and no alarms set."
- The Upcoming list closes on an outside click or Escape.
- **Clock:** the date and time, e.g. "Wed, 2 Dec 2026  14:05:09", in the browser's locale, ticking every second.
- The summary and Upcoming list update once a minute and when cards or filters change, not every second.
- Urgency rules come from `src/lib/cardStatus.ts` (shared with F04), so the bar and the cards always agree.
- No hydration warnings: the clock renders a blank placeholder until the browser takes over.

## Acceptance criteria
- [ ] With the backend running, the bar shows a green dot and "API connected".
- [ ] After stopping the backend, the bar shows a red dot and "API offline" within 15 seconds, and turns green again within 15 seconds of restarting it.
- [ ] On a board with 5 cards, typing a search that matches 2 shows "showing 2 of 5 cards".
- [ ] A card due yesterday adds "· 1 overdue" in red, and the Upcoming badge turns red.
- [ ] Opening Upcoming lists that card under "Overdue" with its column name.
- [ ] Going back to the dashboard shows "Dashboard" and hides the Upcoming button.
- [ ] The clock's seconds change every second, and the dev console shows no hydration warning on load.
- [ ] The bar is readable in dark mode and in every colour scheme.

## Affected files
- `src/components/StatusBar.tsx`: the bar, `UpcomingButton` and `AgendaSection`.
- `src/app/layout.tsx`: page area above the bar (`flex h-screen flex-col`), renders `<StatusBar />`.
- `src/lib/api.ts`: `getHealth()` calls `GET /health`.
- `backend/main.py`: the `/health` endpoint.
- `src/hooks/useNow.ts`: `useNow()` (every second) and `useNowMinute()` (once a minute), shared clocks that are `null` during server rendering.
- `src/lib/cardStatus.ts`: `buildAgenda()` groups the board's cards for the summary and Upcoming list.
- `src/store/boardStore.ts`: `filterColumns()` for the "showing N of M" count.

## Out of scope
- Showing the backend version or response time.
- Upcoming items across all boards (only the open board is covered).
- Clicking an Upcoming item to open its card.

## Tests
- **Level:** unit and end-to-end
- **Runner and location:** none installed yet. Proposed: Vitest in `src/**/*.test.ts(x)` with React Testing Library, Playwright in `e2e/*.spec.ts`.
- **Cases:**
  - [ ] Unit: `buildAgenda()` on a board with one overdue, one due-today, one due-in-2-days and one far-future card puts each in the right group and sets `total` to 3.
  - [ ] Unit: `buildAgenda()` sorts upcoming alarms soonest first and puts a past alarm under `ringing`.
  - [ ] Unit (edge): an empty board gives `total` 0; the Upcoming list shows "Nothing due soon and no alarms set."
  - [ ] Component: with a search filter active, the summary reads "showing 2 of 5 cards".
  - [ ] Component (error): when `getHealth()` rejects, the bar shows "API offline" with a red dot.
  - [ ] E2E: open Upcoming, press Escape, the list closes and any open card dialog stays open.

## Implementation ideas (optional)
Already built as described. Clicking an Upcoming item could later open that card's dialog.

## Open questions and dependencies
- Depends on F04 for due dates, alarms and the urgency rules.
- No test runner is installed yet.
