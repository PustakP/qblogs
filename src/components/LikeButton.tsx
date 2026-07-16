"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getVisitorId } from "@/lib/visitor";

/**
 * Anonymous like toggle. Identity = visitor_id UUID from localStorage;
 * uniqueness is enforced by the likes primary key (post_id, visitor_id).
 * Optimistic UI with rollback on error.
 */
export default function LikeButton({
  postId,
  initialCount,
}: {
  postId: string;
  initialCount: number;
}) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [popping, setPopping] = useState(false);
  const [busy, setBusy] = useState(false);

  // Restore this visitor's like state on mount.
  useEffect(() => {
    setCount(initialCount);
  }, [initialCount]);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const visitorId = getVisitorId();
    supabase
      .from("likes")
      .select("post_id")
      .eq("post_id", postId)
      .eq("visitor_id", visitorId)
      .maybeSingle()
      .then(({ data }) => setLiked(!!data));
  }, [postId]);

  const toggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase || busy) return;

    const visitorId = getVisitorId();
    const nextLiked = !liked;

    // Optimistic update.
    setBusy(true);
    setLiked(nextLiked);
    setCount((c) => Math.max(0, c + (nextLiked ? 1 : -1)));
    if (nextLiked) {
      setPopping(true);
      setTimeout(() => setPopping(false), 220);
    }

    const { error } = nextLiked
      ? await supabase.from("likes").insert({ post_id: postId, visitor_id: visitorId })
      : await supabase
          .from("likes")
          .delete()
          .eq("post_id", postId)
          .eq("visitor_id", visitorId);

    if (error) {
      // Roll back on failure (ignore duplicate-insert races, which mean the
      // like already existed — the UI state is already correct then).
      if (!(nextLiked && error.code === "23505")) {
        setLiked(!nextLiked);
        setCount((c) => Math.max(0, c + (nextLiked ? -1 : 1)));
      }
    }
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className={`group flex items-center gap-1 rounded-button p-1 text-sm transition-colors duration-150 ${
        liked ? "text-like" : "text-text-secondary hover:text-like"
      }`}
    >
      <span className={popping ? "like-pop inline-flex" : "inline-flex"}>
        <Heart size={17} fill={liked ? "currentColor" : "none"} />
      </span>
      {count > 0 && <span>{count}</span>}
    </button>
  );
}
