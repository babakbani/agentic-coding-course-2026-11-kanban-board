"use client";

import { useSyncExternalStore } from "react";

// One shared one-second ticker for every component that shows or checks the
// time (status-bar clock, alarms). Runs only while something is subscribed.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let now = Date.now();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  if (!timer) {
    now = Date.now(); // React re-reads the snapshot after subscribing
    timer = setInterval(() => {
      now = Date.now();
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(onChange);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/**
 * The current time in ms, updated every second. `null` during server
 * rendering and hydration, so the server's time never has to match the
 * browser's; render a placeholder for null.
 */
export function useNow(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => now,
    () => null
  );
}

/**
 * Like useNow, but rounded down to the minute. The value only changes once a
 * minute, so React re-renders a component using it once a minute rather than
 * every second; use it for lots of components, e.g. every card.
 */
export function useNowMinute(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(now / 60_000) * 60_000,
    () => null
  );
}
