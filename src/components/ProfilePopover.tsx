"use client";

import { useEffect, useRef, useState } from "react";
import { User } from "lucide-react";
import Avatar from "./Avatar";
import {
  PROFILE_COLORS,
  clearVisitorProfile,
  getVisitorProfile,
  saveVisitorProfile,
} from "@/lib/visitor";
import type { VisitorProfile } from "@/lib/types";

/**
 * Visitor local-profile editor. Optional and local-only (localStorage) — the
 * profile is attached as display fields to comments the visitor writes.
 */
export default function ProfilePopover() {
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<VisitorProfile | null>(null);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [color, setColor] = useState<string>(PROFILE_COLORS[0]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = getVisitorProfile();
    setProfile(p);
    if (p) {
      setName(p.name);
      setHandle(p.handle);
      setColor(p.color);
    }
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

  const save = () => {
    if (!name.trim()) return;
    const p: VisitorProfile = {
      name: name.trim(),
      handle: handle.trim().replace(/^@/, ""),
      color,
    };
    saveVisitorProfile(p);
    setProfile(p);
    setOpen(false);
  };

  const clear = () => {
    clearVisitorProfile();
    setProfile(null);
    setName("");
    setHandle("");
    setColor(PROFILE_COLORS[0]);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Your visitor profile"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="rounded-button p-1 text-text transition-colors duration-150 hover:bg-bg-secondary"
      >
        {profile ? (
          <Avatar name={profile.name} color={profile.color} size={28} />
        ) : (
          <User size={20} className="m-1" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-theme border border-border bg-card p-4 shadow-lg">
          <p className="mb-1 text-sm font-bold text-text">Your visitor profile</p>
          <p className="mb-3 text-xs text-text-secondary">
            Optional. Stored only in this browser and shown on your comments.
          </p>

          <label className="mb-2 block text-xs font-bold text-text-secondary">
            Display name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder="Anonymous"
              className="mt-1 w-full rounded-theme border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-text-secondary"
            />
          </label>
          <label className="mb-3 block text-xs font-bold text-text-secondary">
            Handle (optional)
            <input
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              maxLength={30}
              placeholder="handle"
              className="mt-1 w-full rounded-theme border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-text-secondary"
            />
          </label>

          <div className="mb-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Avatar color">
            {PROFILE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={`Color ${c}`}
                onClick={() => setColor(c)}
                className={`h-7 w-7 rounded-full transition-transform active:scale-95 ${
                  color === c ? "ring-2 ring-accent ring-offset-2 ring-offset-card" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={clear}
              className="rounded-button px-3 py-1.5 text-sm text-danger transition-colors duration-150 hover:bg-bg-secondary"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!name.trim()}
              className="rounded-button bg-accent px-4 py-1.5 text-sm font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97] disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
