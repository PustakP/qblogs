"use client";

/**
 * Visitor identity — anonymous, local-only, no accounts.
 * A visitor_id UUID is generated once and stored in localStorage; it powers
 * like toggling and comment authorship display. The optional profile
 * (name/handle/color) is attached to comments as plain display fields.
 */

import type { VisitorProfile } from "./types";

const VISITOR_ID_KEY = "qblogs-visitor-id";
const PROFILE_KEY = "qblogs-visitor-profile";

export const PROFILE_COLORS = [
  "#1d9bf0", // blue
  "#f91880", // pink
  "#ff7a00", // orange
  "#ffd400", // yellow
  "#00ba7c", // green
  "#7856ff", // purple
  "#e0245e", // red
  "#71767b", // gray
] as const;

export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

export function getVisitorProfile(): VisitorProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<VisitorProfile>;
    if (!parsed || typeof parsed.name !== "string" || !parsed.name.trim()) return null;
    return {
      name: parsed.name.trim().slice(0, 50),
      handle: (parsed.handle ?? "").trim().replace(/^@/, "").slice(0, 30),
      color: typeof parsed.color === "string" ? parsed.color : PROFILE_COLORS[7],
    };
  } catch {
    return null;
  }
}

export function saveVisitorProfile(profile: VisitorProfile): void {
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function clearVisitorProfile(): void {
  window.localStorage.removeItem(PROFILE_KEY);
}
