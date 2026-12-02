"use client";

import { useEffect, useRef, useState } from "react";

const EMOJIS = [
  "🚀", "🐛", "✨", "🔥", "⭐", "✅", "❗", "❓",
  "💡", "📌", "📝", "📅", "🎯", "🧪", "🔧", "🎨",
  "📈", "💬", "🔒", "⏳", "🎉", "👀", "❤️", "☕",
];

interface EmojiPickerProps {
  value?: string;
  onChange: (emoji: string | null) => void;
}

export function EmojiPicker({ value, onChange }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function pick(emoji: string | null) {
    onChange(emoji);
    setOpen(false);
  }

  return (
    <div className="relative flex-shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={value ? `Emoji: ${value}. Change emoji` : "Add emoji"}
        title={value ? "Change emoji" : "Add emoji"}
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-dashed border-gray-300 text-xl hover:border-blue-400 hover:bg-blue-50 dark:border-gray-600 dark:hover:border-blue-500 dark:hover:bg-gray-800"
      >
        {value ?? (
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-72 rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-800">
          <div className="grid grid-cols-8 gap-1">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => pick(emoji)}
                className={`flex h-8 w-8 items-center justify-center rounded-md text-lg hover:bg-gray-100 dark:hover:bg-gray-700 ${
                  emoji === value ? "bg-blue-100 dark:bg-blue-950" : ""
                }`}
                aria-label={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>
          {value && (
            <button
              type="button"
              onClick={() => pick(null)}
              className="mt-2 w-full rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Remove emoji
            </button>
          )}
        </div>
      )}
    </div>
  );
}
