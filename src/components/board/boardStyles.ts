// Class names shared by the real board and the colour-scheme preview in
// Settings, so the preview always shows what the board will look like.
// (Tailwind scans src/components, so classes here are generated.)
//
// `blue-*`/`indigo-*` are the scheme's accent colours (see color-schemes.css).
// Each surface below uses them in light AND dark mode, so the chosen scheme
// stays visible in both.

/** Board background behind the columns. */
export const BOARD_BACKGROUND =
  "bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 " +
  "dark:from-blue-950 dark:via-gray-900 dark:to-indigo-950";

/** Header bar above the board. The bottom border carries the accent. */
export const BOARD_HEADER =
  "bg-white border-b-2 border-blue-500/30 dark:bg-gray-900 dark:border-blue-500/40";

/** A column's panel. */
export const COLUMN_SURFACE =
  "rounded-xl bg-gray-50 border border-gray-200 dark:bg-gray-900 dark:border-gray-800";

/** The thin bar at the top of a column with no colour of its own. */
export const COLUMN_ACCENT_DEFAULT = "bg-blue-500";

/** A card. */
export const CARD_SURFACE =
  "rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800";
