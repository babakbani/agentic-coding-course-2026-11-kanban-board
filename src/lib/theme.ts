// Appearance settings: dark mode and colour scheme. Both live as attributes on
// <html> and are saved in localStorage.
//
// - Dark mode is Tailwind's class strategy: the `dark` class turns on every
//   `dark:` utility. With no saved choice, the OS preference is used.
// - The colour scheme is `data-scheme`; src/app/color-schemes.css defines the
//   accent colours for each one.

export const THEME_STORAGE_KEY = "theme";
export const SCHEME_STORAGE_KEY = "colorScheme";

export interface ColorScheme {
  id: string;
  name: string;
  description: string;
}

// The first entry is the default. Keep ids in step with color-schemes.css.
export const COLOR_SCHEMES: ColorScheme[] = [
  { id: "ocean", name: "Ocean", description: "Blue and indigo (the original look)" },
  { id: "forest", name: "Forest", description: "Emerald and teal" },
  { id: "grape", name: "Grape", description: "Violet and purple" },
  { id: "sunset", name: "Sunset", description: "Orange and rose" },
  { id: "graphite", name: "Graphite", description: "Slate and zinc" },
];

export const DEFAULT_SCHEME = COLOR_SCHEMES[0].id;

// Runs in <head> before the page is painted, so the saved appearance is in
// place with no flash. Kept as a plain string (not in a "use client" module)
// so the server layout can inline it.
export const themeInitScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){d.classList.add("dark")}var s=localStorage.getItem("${SCHEME_STORAGE_KEY}");if(s&&${JSON.stringify(
  COLOR_SCHEMES.map((s) => s.id)
)}.indexOf(s)!==-1){d.dataset.scheme=s}}catch(e){}})();`;
