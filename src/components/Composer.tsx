"use client";

import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import Avatar from "./Avatar";
import { siteConfig } from "@/config/site";
import { getBrowserSupabase } from "@/lib/supabase/client";
import type { PostWithCounts } from "@/lib/types";

const SOFT_CAP = 280;
const HARD_CAP = 2000;

/**
 * Owner composer (admin). Auto-growing textarea, char-count ring (soft cap
 * 280 → warn color; hard cap 2000), optional image URL field. Doubles as the
 * post editor when `editing` is set.
 */
export default function Composer({
  editing,
  onCancelEdit,
  onSaved,
}: {
  editing?: PostWithCounts | null;
  onCancelEdit?: () => void;
  onSaved?: () => void;
}) {
  const [content, setContent] = useState(editing?.content ?? "");
  const [imageUrl, setImageUrl] = useState(editing?.image_url ?? "");
  const [showImage, setShowImage] = useState(!!editing?.image_url);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load post into the composer when entering edit mode.
  useEffect(() => {
    setContent(editing?.content ?? "");
    setImageUrl(editing?.image_url ?? "");
    setShowImage(!!editing?.image_url);
    setError(null);
    textareaRef.current?.focus();
  }, [editing]);

  // Auto-grow the textarea.
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [content]);

  const len = content.length;
  const over = len > SOFT_CAP;
  // Ring progress toward the soft cap.
  const R = 9;
  const CIRC = 2 * Math.PI * R;
  const progress = Math.min(1, len / SOFT_CAP);

  const submit = async () => {
    const supabase = getBrowserSupabase();
    if (!supabase || !content.trim() || busy) return;
    setBusy(true);
    setError(null);

    const payload = {
      content: content.trim(),
      image_url: imageUrl.trim() || null,
    };
    const { error: err } = editing
      ? await supabase
          .from("posts")
          .update({ ...payload, updated_at: new Date().toISOString() })
          .eq("id", editing.id)
      : await supabase.from("posts").insert(payload);

    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setContent("");
    setImageUrl("");
    setShowImage(false);
    onSaved?.();
  };

  return (
    <div className="border-b border-border p-4">
      {editing && (
        <p className="mb-2 text-sm font-bold text-accent">Editing post</p>
      )}
      <div className="flex gap-3">
        <Avatar
          name={siteConfig.ownerName}
          src={siteConfig.ownerAvatar || null}
          color="#1d9bf0"
          size={40}
        />
        <div className="min-w-0 flex-1">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={HARD_CAP}
            rows={2}
            placeholder="What's happening?"
            className="w-full resize-none bg-transparent text-lg text-text placeholder:text-text-secondary focus:outline-none"
            style={{ outline: "none" }}
          />

          {showImage && (
            <div className="mb-2 flex items-center gap-2">
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL (https://…)"
                className="w-full rounded-theme border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-text-secondary"
              />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => {
                  setShowImage(false);
                  setImageUrl("");
                }}
                className="rounded-button p-1 text-text-secondary transition-colors duration-150 hover:text-danger"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {error && <p className="mb-2 text-sm text-danger">{error}</p>}

          <div className="flex items-center justify-between border-t border-border pt-3">
            <button
              type="button"
              aria-label="Add image URL"
              onClick={() => setShowImage(true)}
              className="rounded-button p-1.5 text-accent transition-colors duration-150 hover:bg-bg-secondary"
            >
              <ImageIcon size={18} />
            </button>

            <div className="flex items-center gap-3">
              {len > 0 && (
                <span className="flex items-center gap-2">
                  {over && (
                    <span className={`text-sm ${len >= HARD_CAP ? "text-danger" : "text-danger"}`}>
                      {SOFT_CAP - len}
                    </span>
                  )}
                  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
                    <circle
                      cx="11"
                      cy="11"
                      r={R}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="2"
                    />
                    <circle
                      cx="11"
                      cy="11"
                      r={R}
                      fill="none"
                      stroke={over ? "var(--danger)" : "var(--accent)"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray={CIRC}
                      strokeDashoffset={CIRC * (1 - progress)}
                      transform="rotate(-90 11 11)"
                    />
                  </svg>
                </span>
              )}

              {editing && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="rounded-button border border-border px-4 py-1.5 text-sm font-bold text-text transition-colors duration-150 hover:bg-bg-secondary"
                >
                  Cancel
                </button>
              )}
              <button
                type="button"
                onClick={submit}
                disabled={!content.trim() || busy}
                className="rounded-button bg-accent px-4 py-1.5 text-sm font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97] disabled:opacity-50"
              >
                {busy ? "Posting…" : editing ? "Save" : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
