"use client";

import { useSyncExternalStore } from "react";
import {
  COLOR_SCHEMES,
  DEFAULT_SCHEME,
  SCHEME_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "@/lib/theme";

// The source of truth is <html> itself (the `dark` class and `data-scheme`,
// set before paint by themeInitScript), so every switch on the page stays in
// step by watching it rather than keeping its own copy.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-scheme"],
  });
  return () => observer.disconnect();
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (e.g. blocked); the choice lasts for this page only.
  }
}

export function useDarkMode(): [boolean, (on: boolean) => void] {
  const isDark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  function setDark(on: boolean) {
    document.documentElement.classList.toggle("dark", on);
    save(THEME_STORAGE_KEY, on ? "dark" : "light");
  }

  return [isDark, setDark];
}

export function useColorScheme(): [string, (id: string) => void] {
  const scheme = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.scheme ?? DEFAULT_SCHEME,
    () => DEFAULT_SCHEME
  );

  function setScheme(id: string) {
    if (!COLOR_SCHEMES.some((s) => s.id === id)) return;
    document.documentElement.dataset.scheme = id;
    save(SCHEME_STORAGE_KEY, id);
  }

  return [scheme, setScheme];
}
