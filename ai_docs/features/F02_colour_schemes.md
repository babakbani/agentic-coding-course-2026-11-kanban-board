# F02: Colour schemes

**Status:** Implemented (spec written afterwards, to record what was built)
**Created:** 2026-12-02
**Related specs:** F01

## Goal
Users can pick the app's accent colours from five ready-made colour schemes in a Settings dialog, with a live preview. The board feels personal, and colours that carry meaning (red for overdue, green for "API connected") stay the same in every scheme.

## User story
As a person who uses the board every day, I want to choose its accent colours so that it looks the way I like.

## Current behaviour
Before this feature the accent colour was always blue and indigo. Each new column was also given a fixed colour in turn (blue, green, amber and so on) that the user could not choose.

## Requirements
- A Settings button (next to the dark mode switch from F01) opens a Settings dialog.
- The dialog offers five schemes as a radio group: Ocean (default, blue and indigo), Forest (emerald and teal), Grape (violet and purple), Sunset (orange and rose), Graphite (slate and zinc).
- Hovering a scheme shows it in a preview below the list, labelled "Preview: <name> (hovering)"; clicking it applies it to the whole app.
- The choice is saved in localStorage (key `colorScheme`) and applied before the first paint, like the theme in F01.
- An unknown saved value falls back to Ocean.
- Schemes change only the accent colours. Colours with a fixed meaning (red, amber, green, gray) do not change.
- Columns have no colour by default: their accent bar follows the scheme. A colour stored on a column still overrides it.
- Columns that still had one of the old automatic colours are cleared once, so they follow the scheme too.
- Every scheme works in both light and dark mode.

## Acceptance criteria
- [ ] Clicking Settings on the dashboard or a board opens a dialog listing the five schemes, with Ocean selected on a fresh browser.
- [ ] Hovering "Forest" changes only the preview; the rest of the page stays as it was.
- [ ] Clicking "Sunset" turns buttons, focus rings, the board background and column accent bars orange and rose at once.
- [ ] After a reload, the last chosen scheme is still active, with no flash of blue first.
- [ ] With `colorScheme` set to `"nonsense"` in localStorage, the app opens in Ocean.
- [ ] An overdue badge is red in every scheme.
- [ ] A column created before this feature with the old automatic colour `#10B981` follows the scheme after the backend restarts once.
- [ ] The scheme list can be used with the keyboard, and the dialog closes with Escape.

## Affected files
- `tailwind.config.js`: maps `blue-*` and `indigo-*` to CSS variables (`fromVars`), so they become the accent palette.
- `src/app/color-schemes.css`: generated; one block of `--blue-*` and `--indigo-*` RGB values per `[data-scheme="…"]`.
- `src/app/layout.tsx`: imports `color-schemes.css`.
- `src/lib/theme.ts`: `COLOR_SCHEMES`, `DEFAULT_SCHEME`, `SCHEME_STORAGE_KEY`; `themeInitScript` sets `data-scheme` before paint.
- `src/hooks/useAppearance.ts`: `useColorScheme()`, which reads and sets `data-scheme`.
- `src/components/ui/SettingsButton.tsx`: the button, the Settings dialog, the radio group and `SchemePreview`.
- `src/components/board/boardStyles.ts`: `BOARD_BACKGROUND` gradient in the accent colours.
- `src/components/board/ColumnList.tsx`: "Add column" button styled for the accent background.
- `backend/main.py`: `_run_data_migrations()` version 1 clears the old automatic column colours.

## Out of scope
- Custom colours chosen with a colour picker.
- A per-board scheme; the scheme applies to the whole app.
- Letting the user pick a colour for a single column in the UI.

## Tests
- **Level:** unit, integration and end-to-end
- **Runner and location:** none installed yet. Proposed: Vitest in `src/**/*.test.ts`, pytest in `backend/tests/`, Playwright in `e2e/*.spec.ts`.
- **Cases:**
  - [ ] Unit: every `id` in `COLOR_SCHEMES` has a matching `[data-scheme="<id>"]` block in `color-schemes.css` with all shades 50 to 950.
  - [ ] Unit: `useColorScheme()` setter with `"grape"` sets `data-scheme="grape"` and saves it; with an unknown id it changes nothing.
  - [ ] Unit (edge): `themeInitScript` with a saved unknown scheme leaves `data-scheme` unset (Ocean).
  - [ ] Integration (pytest): a fresh database with a column coloured `#3b82f6` (lower case) has `color = NULL` after `_run_data_migrations()`, and `user_version` is 1.
  - [ ] Integration (edge): a column coloured `#123456` keeps its colour; running the migration a second time changes nothing.
  - [ ] E2E: choose Sunset, reload, the "New board" button has the Sunset accent colour.

## Implementation ideas (optional)
Already built as described. The CSS is generated from Tailwind's palette, so adding a scheme means one CSS block plus one `COLOR_SCHEMES` entry.

## Open questions and dependencies
- Depends on F01: the init script and the Settings button sit next to the dark mode switch.
- `color-schemes.css` says it is generated, but the generator script is not in the repo. Should it be added so new schemes can be made the same way?
- No test runner is installed yet.
