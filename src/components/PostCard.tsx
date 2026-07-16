"use client";

import { useRouter } from "next/navigation";
import { MessageCircle, Pencil, Trash2 } from "lucide-react";
import Avatar from "./Avatar";
import Linkify from "./Linkify";
import RelativeTime from "./RelativeTime";
import LikeButton from "./LikeButton";
import ShareButton from "./ShareButton";
import { siteConfig } from "@/config/site";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useOwner } from "@/lib/useOwner";
import type { PostWithCounts } from "@/lib/types";

/**
 * A single post in the timeline / permalink. Whole card navigates to
 * /post/[id]; every action stops propagation.
 */
export default function PostCard({
  post,
  detail = false,
  onEdit,
  onDeleted,
}: {
  post: PostWithCounts;
  /** Permalink page: no click-through, no comment-icon navigation. */
  detail?: boolean;
  /** Admin callbacks (edit opens the composer in edit mode). */
  onEdit?: (post: PostWithCounts) => void;
  onDeleted?: (id: string) => void;
}) {
  const router = useRouter();
  const { isOwner } = useOwner();

  const open = () => {
    if (!detail) router.push(`/post/${post.id}`);
  };

  const del = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!window.confirm("Delete this post? This also deletes its comments and likes.")) return;
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { error } = await supabase.from("posts").delete().eq("id", post.id);
    if (error) {
      window.alert(`Could not delete: ${error.message}`);
      return;
    }
    if (onDeleted) onDeleted(post.id);
    else router.refresh();
  };

  return (
    <article
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !detail) open();
      }}
      role={detail ? undefined : "link"}
      tabIndex={detail ? undefined : 0}
      aria-label={detail ? undefined : "Open post"}
      className={`block border-b border-border p-4 transition-colors duration-150 ${
        detail ? "" : "cursor-pointer hover:bg-bg-secondary"
      }`}
    >
      <div className="flex gap-3">
        <Avatar
          name={siteConfig.ownerName}
          src={siteConfig.ownerAvatar || null}
          color="#1d9bf0"
          size={40}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 text-[15px]">
            <span className="truncate font-bold text-text">{siteConfig.ownerName}</span>
            <span className="truncate text-text-secondary">@{siteConfig.ownerHandle}</span>
            <span aria-hidden className="text-text-secondary">
              ·
            </span>
            <RelativeTime iso={post.created_at} />
          </div>

          <Linkify text={post.content} className="mt-1 text-[15px] leading-normal text-text" />

          {post.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.image_url}
              alt=""
              loading="lazy"
              className="mt-3 max-h-[510px] w-full rounded-theme border border-border object-cover"
              onClick={(e) => e.stopPropagation()}
            />
          )}

          <div className="mt-3 flex max-w-md items-center justify-between text-text-secondary">
            <button
              type="button"
              aria-label={`${post.comment_count} comments`}
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (!detail) router.push(`/post/${post.id}`);
              }}
              className="flex items-center gap-1 rounded-button p-1 text-sm transition-colors duration-150 hover:text-accent"
            >
              <MessageCircle size={17} />
              {post.comment_count > 0 && <span>{post.comment_count}</span>}
            </button>

            <LikeButton postId={post.id} initialCount={post.like_count} />
            <ShareButton postId={post.id} />

            {isOwner && (
              <span className="flex items-center gap-1">
                {onEdit && (
                  <button
                    type="button"
                    aria-label="Edit post"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onEdit(post);
                    }}
                    className="rounded-button p-1 transition-colors duration-150 hover:text-accent"
                  >
                    <Pencil size={17} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Delete post"
                  onClick={del}
                  className="rounded-button p-1 transition-colors duration-150 hover:text-danger"
                >
                  <Trash2 size={17} />
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
