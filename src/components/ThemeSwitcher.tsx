"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  THEMES,
  isValidTheme,
} from "@/lib/themes";

/**
 * Theme switcher popover. Persists to localStorage ("qblogs-theme") and swaps
 * the data-theme attribute; themes.css does the rest. The pre-paint inline
 * script in app/layout.tsx restores the choice before first paint.
 */
export default function ThemeSwitcher({
  variant = "icon",
}: {
  variant?: "icon" | "row";
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(DEFAULT_THEME);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isValidTheme(stored)) setActive(stored);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (id: string) => {
    setActive(id);
    window.localStorage.setItem(THEME_STORAGE_KEY, id);
    document.documentElement.setAttribute("data-theme", id);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Switch theme"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-3 rounded-button p-2 text-text transition-colors duration-150 hover:bg-bg-secondary ${
          variant === "row" ? "w-full px-4 py-3 font-bold" : ""
        }`}
      >
        <Palette size={variant === "row" ? 22 : 20} />
        {variant === "row" && <span>Theme</span>}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-56 rounded-theme border border-border bg-card p-1 shadow-lg">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => choose(theme.id)}
              className="flex w-full items-center gap-3 rounded-theme px-3 py-2 text-left text-sm text-text transition-colors duration-150 hover:bg-bg-secondary"
            >
              <span
                aria-hidden
                className="h-4 w-4 shrink-0 rounded-full border border-border"
                style={{ backgroundColor: theme.swatch }}
              />
              <span className="flex-1">{theme.label}</span>
              {active === theme.id && <Check size={16} className="text-accent" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
