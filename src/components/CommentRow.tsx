"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import Avatar from "./Avatar";
import Linkify from "./Linkify";
import RelativeTime from "./RelativeTime";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useOwner } from "@/lib/useOwner";
import type { Comment } from "@/lib/types";

/** One comment. The owner gets a delete (moderation) button. */
export default function CommentRow({
  comment,
  onDeleted,
}: {
  comment: Comment;
  onDeleted?: (id: string) => void;
}) {
  const router = useRouter();
  const { isOwner } = useOwner();
  const name = comment.author_name?.trim() || "Anonymous";

  const del = async () => {
    if (!window.confirm("Delete this comment?")) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("comments").delete().eq("id", comment.id);
    if (error) {
      window.alert(`Could not delete: ${error.message}`);
      return;
    }
    if (onDeleted) onDeleted(comment.id);
    else router.refresh();
  };

  return (
    <div className="flex gap-3 border-b border-border p-4">
      <Avatar name={name} color={comment.author_color ?? "#71767b"} size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2 text-sm">
          <span className="truncate font-bold text-text">{name}</span>
          {comment.author_handle && (
            <span className="truncate text-text-secondary">@{comment.author_handle}</span>
          )}
          <span aria-hidden className="text-text-secondary">
            ·
          </span>
          <RelativeTime iso={comment.created_at} />
          {isOwner && (
            <button
              type="button"
              aria-label="Delete comment"
              onClick={del}
              className="ml-auto rounded-button p-1 text-text-secondary transition-colors duration-150 hover:text-danger"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
        <Linkify text={comment.content} className="mt-0.5 text-[15px] text-text" />
      </div>
    </div>
  );
}
