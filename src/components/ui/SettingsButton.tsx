"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useColorScheme } from "@/hooks/useAppearance";
import { COLOR_SCHEMES } from "@/lib/theme";
import {
  BOARD_BACKGROUND,
  BOARD_HEADER,
  CARD_SURFACE,
  COLUMN_ACCENT_DEFAULT,
  COLUMN_SURFACE,
} from "@/components/board/boardStyles";

// How the preview works: color-schemes.css defines each scheme's colours under
// [data-scheme="..."], and that applies to any element, not only <html>. So
// putting data-scheme on a wrapper makes the `blue-*`/`indigo-*` classes
// inside it show that scheme, without changing the rest of the page.

export function SettingsButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [scheme, setScheme] = useColorScheme();
  // The scheme being pointed at or focused; the preview shows it, falling
  // back to the selected one.
  const [hovered, setHovered] = useState<string | null>(null);
  const previewId = hovered ?? scheme;
  const previewName = COLOR_SCHEMES.find((s) => s.id === previewId)?.name ?? "";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Settings"
        title="Settings"
        className="flex-shrink-0 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setHovered(null);
        }}
        size="lg"
        title="Settings"
      >
        <div className="max-h-[85vh] space-y-6 overflow-y-auto p-6">
          <h2 className="text-lg font-semibold">Settings</h2>

          <section className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Dark mode</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">The preview below follows it too</p>
            </div>
            <ThemeToggle />
          </section>

          <section>
            <h3 className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Colour scheme</h3>

            <div
              role="radiogroup"
              aria-label="Colour scheme"
              className="grid grid-cols-1 gap-2 sm:grid-cols-2"
              onMouseLeave={() => setHovered(null)}
            >
              {COLOR_SCHEMES.map((s) => {
                const selected = s.id === scheme;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-scheme={s.id}
                    onClick={() => setScheme(s.id)}
                    onMouseEnter={() => setHovered(s.id)}
                    onFocus={() => setHovered(s.id)}
                    onBlur={() => setHovered(null)}
                    className={clsx(
                      "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                      selected
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-950/40"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:hover:border-gray-600 dark:hover:bg-gray-800"
                    )}
                  >
                    {/* Swatch strip: the shades the app uses most */}
                    <span className="flex h-8 flex-shrink-0 overflow-hidden rounded-md" aria-hidden="true">
                      <span className="w-3 bg-blue-100" />
                      <span className="w-3 bg-blue-300" />
                      <span className="w-3 bg-blue-500" />
                      <span className="w-3 bg-blue-700" />
                      <span className="w-3 bg-indigo-800" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                        {s.name}
                        {s.id === COLOR_SCHEMES[0].id && (
                          <span className="ml-1.5 text-xs font-normal text-gray-500 dark:text-gray-400">(default)</span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-gray-500 dark:text-gray-400">{s.description}</span>
                    </span>
                    {selected && (
                      <svg className="h-5 w-5 flex-shrink-0 text-blue-600 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <p className="mb-1.5 text-xs text-gray-500 dark:text-gray-400" aria-live="polite">
                Preview: <span className="font-medium text-gray-700 dark:text-gray-300">{previewName}</span>
                {previewId !== scheme && " (hovering)"}
              </p>
              <SchemePreview schemeId={previewId} />
            </div>
          </section>

          <div className="flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setIsOpen(false);
                setHovered(null);
              }}
            >
              Done
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

/**
 * A miniature, non-interactive board drawn in the given scheme. It uses the
 * board's own class names (boardStyles.ts), so it matches the real board in
 * light and dark mode; change those, not classes here.
 */
function SchemePreview({ schemeId }: { schemeId: string }) {
  const columns = [
    { title: "Backlog", cards: ["Write the spec", "Sketch the UI"] },
    { title: "In Progress", cards: ["Build the API"], alarm: true },
    { title: "Done", cards: ["Set up repo"] },
  ];

  return (
    <div
      data-scheme={schemeId}
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-gray-200 text-[10px] leading-tight shadow-sm dark:border-gray-700"
    >
      {/* Header: same layout as BoardHeader (title, search, Filter, switch, gear) */}
      <div className={`flex items-center gap-2 px-3 py-2 ${BOARD_HEADER}`}>
        <span className="font-bold text-gray-900 dark:text-gray-100">Product launch</span>
        <span className="flex-1" />
        <span className="w-16 rounded-md border border-gray-300 bg-white px-1.5 py-0.5 text-gray-400 dark:border-gray-600 dark:bg-gray-800">
          Search…
        </span>
        <span className="rounded-md border border-gray-300 bg-white px-1.5 py-0.5 text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200">
          Filter
        </span>
        <span className="h-2.5 w-5 rounded-full bg-gray-300 dark:bg-blue-600" />
      </div>

      {/* Board */}
      <div className={`flex gap-2 p-3 ${BOARD_BACKGROUND}`}>
        {columns.map((col) => (
          <div key={col.title} className={`flex-1 ${COLUMN_SURFACE}`}>
            <div className={`h-0.5 rounded-t-xl ${COLUMN_ACCENT_DEFAULT}`} />
            <div className="px-2 pt-1.5 pb-1 font-semibold text-gray-800 dark:text-gray-200">{col.title}</div>
            <div className="space-y-1 px-1.5 pb-1.5">
              {col.cards.map((card) => (
                <div
                  key={card}
                  className={`px-1.5 py-1 text-gray-900 dark:text-gray-100 ${CARD_SURFACE}`}
                >
                  {card}
                  {col.alarm && (
                    <span className="mt-0.5 block w-fit rounded bg-blue-50 px-1 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                      ⏰ 14:30
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
