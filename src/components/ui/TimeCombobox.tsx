"use client";

import { useEffect, useId, useRef, useState } from "react";
import { clsx } from "clsx";
import { formatTimeOfDay, parseTimeOfDay } from "@/lib/dates";

/** 12:00 AM to 11:45 PM in 15-minute steps (96 options). */
const OPTIONS = Array.from({ length: 96 }, (_, i) => i * 15);

interface TimeComboboxProps {
  /** Minutes after midnight, or null for no time. */
  value: number | null;
  onChange: (minutes: number | null) => void;
  id?: string;
  placeholder?: string;
}

/**
 * A time box: pick from the list, or type any time ("3:13pm", "15:13").
 * The typed text is checked when you press Enter or leave the box.
 */
export function TimeCombobox({ value, onChange, id, placeholder = "Time" }: TimeComboboxProps) {
  const listId = useId();
  const [text, setText] = useState(value === null ? "" : formatTimeOfDay(value));
  const [syncedValue, setSyncedValue] = useState(value);
  const [open, setOpen] = useState(false);
  const [invalid, setInvalid] = useState(false);
  // Index into OPTIONS of the highlighted option while the list is open
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Show the new value when it changes from outside (e.g. a save came back).
  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value === null ? "" : formatTimeOfDay(value));
    setInvalid(false);
  }

  /** The option at or just before `minutes`, so the list opens near it. */
  function nearestIndex(minutes: number | null): number {
    return minutes === null ? 36 /* 9:00 AM */ : Math.min(95, Math.floor(minutes / 15));
  }

  function openList() {
    setActive(nearestIndex(parseTimeOfDay(text) ?? value));
    setOpen(true);
  }

  // Keep the highlighted option in view
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function choose(minutes: number) {
    setText(formatTimeOfDay(minutes));
    setInvalid(false);
    setOpen(false);
    if (minutes !== value) onChange(minutes);
  }

  /** Check the typed text: save it if it's a time, flag it if not. */
  function commitText() {
    if (text.trim() === "") {
      setInvalid(false);
      if (value !== null) onChange(null);
      return;
    }
    const minutes = parseTimeOfDay(text);
    if (minutes === null) {
      setInvalid(true);
      return;
    }
    choose(minutes);
  }

  return (
    <div className="relative" ref={rootRef}>
      <div className="flex">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="none"
          aria-invalid={invalid}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          onChange={(e) => {
            setText(e.target.value);
            setInvalid(false);
          }}
          onFocus={openList}
          onClick={() => !open && openList()}
          onBlur={(e) => {
            // Clicking an option moves focus into the list; let that click win.
            if (rootRef.current?.contains(e.relatedTarget as Node)) return;
            setOpen(false);
            commitText();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) return openList();
              setActive((i) => Math.max(0, Math.min(95, i + (e.key === "ArrowDown" ? 1 : -1))));
            } else if (e.key === "Enter") {
              e.preventDefault();
              // Typed something? Use it. Otherwise take the highlighted option.
              const edited = text !== (value === null ? "" : formatTimeOfDay(value));
              if (edited) {
                setOpen(false);
                commitText();
              } else if (open) {
                choose(OPTIONS[active]);
              }
            } else if (e.key === "Escape" && open) {
              // Close the list only: Modal ignores an Escape that was
              // already handled (defaultPrevented).
              e.preventDefault();
              setOpen(false);
            }
          }}
          className={clsx(
            "w-32 rounded-l-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:text-gray-100",
            invalid ? "border-red-400 dark:border-red-500" : "border-gray-300 dark:border-gray-600"
          )}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show times"
          // Keep focus in the input: if the button took it, the input's blur
          // would see focus still inside and skip saving a typed time.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) {
              setOpen(false);
            } else {
              inputRef.current?.focus();
              openList();
            }
          }}
          className="rounded-r-lg border border-l-0 border-gray-300 px-2 text-gray-500 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {invalid && (
        <p className="mt-1 text-xs text-red-600 dark:text-red-400" role="alert">
          Type a time like 3:13 PM or 15:13
        </p>
      )}

      {open && (
        <ul
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label="Times"
          tabIndex={-1}
          className="absolute left-0 top-full z-30 mt-1 max-h-56 w-40 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 text-sm shadow-xl dark:border-gray-700 dark:bg-gray-800"
        >
          {OPTIONS.map((minutes, i) => (
            <li
              key={minutes}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={minutes === value}
              // mousedown, not click: runs before the input's blur
              onMouseDown={(e) => {
                e.preventDefault();
                choose(minutes);
              }}
              onMouseEnter={() => setActive(i)}
              className={clsx(
                "cursor-pointer px-3 py-1.5 tabular-nums",
                i === active && "bg-blue-50 dark:bg-blue-950",
                minutes === value
                  ? "font-semibold text-blue-700 dark:text-blue-300"
                  : "text-gray-800 dark:text-gray-200"
              )}
            >
              {formatTimeOfDay(minutes)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
