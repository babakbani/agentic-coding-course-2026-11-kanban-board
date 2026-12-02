# F01: Dark mode

**Status:** Implemented (spec written afterwards, to record what was built)
**Created:** 2026-12-02
**Related specs:** F02

## Goal
Users can switch the whole app between a light and a dark look, and the app remembers the choice. This makes the board comfortable to use at night and matches people who run their system in dark mode.

## User story
As a person using the board in the evening, I want to switch to a dark theme so that the bright white screen does not strain my eyes.

## Current behaviour
Before this feature the app had only a light theme. There was no switch, and the system's dark mode setting was ignored.

## Requirements
- A dark mode switch (sun and moon icons around a toggle) appears in the header of the dashboard and of every board.
- Turning it on applies a dark theme to every page, dialog, card, the status bar and the alarm alerts.
- The choice is saved in the browser (localStorage key `theme`, value `dark` or `light`) and used on the next visit.
- With no saved choice, the app follows the operating system's light or dark setting.
- The saved theme is applied before the page is first painted, so there is no flash of the wrong theme on load.
- Every switch on the page shows the same state at all times (e.g. the dashboard and board header switches never disagree).
- New UI must include `dark:` variants for its colours.

## Acceptance criteria
- [ ] Clicking the switch on the dashboard turns the whole page dark at once, including the status bar.
- [ ] After a page reload the theme is the one chosen last.
- [ ] With localStorage cleared and the OS set to dark, the app opens dark; with the OS set to light, it opens light.
- [ ] Reloading a dark page never shows a white flash first.
- [ ] Opening a card dialog, the Settings dialog and an alarm alert in dark mode shows dark backgrounds with readable text.
- [ ] The switch is reachable by keyboard and announced as a switch called "Dark mode" with its on or off state.
- [ ] If localStorage is blocked, the switch still works for the current page and nothing crashes.

## Affected files
- `tailwind.config.js`: `darkMode: "class"`, so the `dark` class on `<html>` turns on every `dark:` utility.
- `src/lib/theme.ts`: `THEME_STORAGE_KEY` and `themeInitScript`, which sets the `dark` class in `<head>` before paint.
- `src/app/layout.tsx`: inlines `themeInitScript` and sets `suppressHydrationWarning` on `<html>`; dark body colours.
- `src/hooks/useAppearance.ts`: `useDarkMode()`, which reads the `dark` class with `useSyncExternalStore` and a `MutationObserver` and saves the choice.
- `src/components/ui/ThemeToggle.tsx`: the switch (`role="switch"`, `aria-checked`).
- `src/app/page.tsx`, `src/components/board/BoardHeader.tsx`: place the switch in the headers.
- All components in `src/components/**`: `dark:` variants on their colours.

## Out of scope
- A third "follow the system" option in the UI once a choice has been made (clearing localStorage is the only way back).
- Reacting live to the OS switching theme while the page is open.
- Saving the theme on the server or per user.

## Tests
- **Level:** unit and end-to-end
- **Runner and location:** none installed yet. Proposed: Vitest with jsdom in `src/**/*.test.ts` for hooks and the init script, Playwright in `e2e/*.spec.ts` for the browser checks.
- **Cases:**
  - [ ] Unit: `useDarkMode()` setter `true` adds the `dark` class to `<html>` and stores `"dark"` under `theme`.
  - [ ] Unit: running `themeInitScript` with `theme = "dark"` in localStorage adds the `dark` class; with `"light"` it does not, even if `matchMedia` reports dark.
  - [ ] Unit (edge): with nothing saved, `themeInitScript` follows a mocked `prefers-color-scheme: dark`.
  - [ ] Unit (error): when `localStorage.setItem` throws, the setter still toggles the class and does not throw.
  - [ ] E2E: toggle on the dashboard, reload, the page is still dark and the board header switch shows "on".
  - [ ] E2E (edge): two switches on screen at once stay in step after one is clicked.

## Implementation ideas (optional)
Already built as described. A later improvement could be a three-way control (Light, Dark, System) in the Settings dialog from F02.

## Open questions and dependencies
- No test runner is installed yet (`package.json` has no test script). Choosing and adding one (e.g. Vitest and Playwright) is needed before the tests above can be written.
