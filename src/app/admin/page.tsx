"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, LogOut } from "lucide-react";
import Header from "@/components/Header";
import Composer from "@/components/Composer";
import PostCard from "@/components/PostCard";
import CommentRow from "@/components/CommentRow";
import EmptyState from "@/components/EmptyState";
import { FeedSkeleton } from "@/components/Skeleton";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useOwner } from "@/lib/useOwner";
import type { Comment, PostWithCounts } from "@/lib/types";

/**
 * `/admin` — owner only: composer, edit/delete own posts, delete any comment.
 * Access: redirects to /login when not authenticated as the owner. The env
 * check (NEXT_PUBLIC_OWNER_ID) is UX gating; RLS is the real enforcement.
 */
export default function AdminPage() {
  const router = useRouter();
  const { loading, session, isOwner } = useOwner();
  const [posts, setPosts] = useState<PostWithCounts[] | null>(null);
  const [editing, setEditing] = useState<PostWithCounts | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const { data, error: err } = await supabase
      .from("posts_with_counts")
      .select("*")
      .order("created_at", { ascending: false });
    if (err) setError(err.message);
    else setPosts((data ?? []) as PostWithCounts[]);
  }, []);

  useEffect(() => {
    if (!loading && (!session || !isOwner)) {
      router.replace("/login");
    }
  }, [loading, session, isOwner, router]);

  useEffect(() => {
    if (isOwner) load();
  }, [isOwner, load]);

  if (loading || !session || !isOwner) {
    return (
      <>
        <Header title="Admin" />
        <FeedSkeleton />
      </>
    );
  }

  return (
    <>
      <Header title="Admin" />

      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <p className="text-sm text-text-secondary">
          Logged in as <span className="font-bold text-text">{session.user.email}</span>
        </p>
        <button
          type="button"
          onClick={async () => {
            const supabase = getBrowserSupabase();
            await supabase?.auth.signOut();
            router.replace("/");
          }}
          className="flex items-center gap-1 rounded-button px-2 py-1 text-sm text-text-secondary transition-colors duration-150 hover:text-danger"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>

      <Composer
        editing={editing}
        onCancelEdit={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          load();
        }}
      />

      {error && <p className="p-4 text-sm text-danger">{error}</p>}
      {!posts ? (
        <FeedSkeleton />
      ) : posts.length === 0 ? (
        <EmptyState title="Nothing posted yet" hint="Write your first post above." />
      ) : (
        posts.map((post) => (
          <AdminPost
            key={post.id}
            post={post}
            onEdit={(p) => {
              setEditing(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onDeleted={() => {
              if (editing?.id === post.id) setEditing(null);
              load();
            }}
          />
        ))
      )}
    </>
  );
}

/** Post row with expandable comment moderation. */
function AdminPost({
  post,
  onEdit,
  onDeleted,
}: {
  post: PostWithCounts;
  onEdit: (p: PostWithCounts) => void;
  onDeleted: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<Comment[] | null>(null);

  const toggleComments = async () => {
    const next = !open;
    setOpen(next);
    if (next && comments === null) {
      const supabase = getBrowserSupabase();
      if (!supabase) return;
      const { data } = await supabase
        .from("comments")
        .select("*")
        .eq("post_id", post.id)
        .order("created_at", { ascending: true });
      setComments((data ?? []) as Comment[]);
    }
  };

  return (
    <div>
      <PostCard post={post} onEdit={onEdit} onDeleted={onDeleted} />
      <button
        type="button"
        onClick={toggleComments}
        className="flex w-full items-center gap-1 border-b border-border px-4 py-2 text-sm text-accent transition-colors duration-150 hover:bg-bg-secondary"
      >
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        {open ? "Hide comments" : `Moderate comments (${post.comment_count})`}
      </button>
      {open &&
        (comments === null ? (
          <p className="border-b border-border p-4 text-sm text-text-secondary">
            Loading comments…
          </p>
        ) : comments.length === 0 ? (
          <p className="border-b border-border p-4 text-sm text-text-secondary">
            No comments on this post.
          </p>
        ) : (
          comments.map((c) => (
            <CommentRow
              key={c.id}
              comment={c}
              onDeleted={(id) => setComments((cs) => (cs ?? []).filter((x) => x.id !== id))}
            />
          ))
        ))}
    </div>
  );
}
