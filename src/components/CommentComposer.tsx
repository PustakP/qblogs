"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import Avatar from "./Avatar";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { getVisitorId, getVisitorProfile, saveVisitorProfile } from "@/lib/visitor";
import type { VisitorProfile } from "@/lib/types";

const MAX_LEN = 1000;

/**
 * Anonymous comment composer. If the visitor has a local profile, shows a
 * "commenting as <name>" chip; otherwise an optional inline name field.
 * Profile is attached to the comment as plain display fields.
 */
export default function CommentComposer({ postId }: { postId: string }) {
  const router = useRouter();
  const [profile, setProfile] = useState<VisitorProfile | null>(null);
  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setProfile(getVisitorProfile());
  }, []);

  const submit = async () => {
    const supabase = getBrowserSupabase();
    if (!supabase || !content.trim() || busy) return;
    setBusy(true);
    setError(null);

    // If the visitor typed an inline name and has no profile yet, adopt it
    // as their local profile for future comments.
    let author = profile;
    if (!author && name.trim()) {
      author = { name: name.trim(), handle: "", color: "#71767b" };
      saveVisitorProfile(author);
      setProfile(author);
    }

    const { error: err } = await supabase.from("comments").insert({
      post_id: postId,
      visitor_id: getVisitorId(),
      author_name: author?.name ?? null,
      author_handle: author?.handle || null,
      author_color: author?.color ?? null,
      content: content.trim(),
    });

    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setContent("");
    router.refresh();
  };

  return (
    <div className="border-b border-border p-4">
      <div className="flex gap-3">
        <Avatar
          name={profile?.name ?? "Anonymous"}
          color={profile?.color ?? "#71767b"}
          size={40}
        />
        <div className="min-w-0 flex-1">
          {profile ? (
            <p className="mb-1 text-xs text-text-secondary">
              Commenting as{" "}
              <span className="font-bold text-text">
                {profile.name}
                {profile.handle ? ` @${profile.handle}` : ""}
              </span>
            </p>
          ) : (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              placeholder="Name (optional)"
              className="mb-2 w-full max-w-xs rounded-theme border border-border bg-bg px-3 py-1.5 text-sm text-text placeholder:text-text-secondary"
            />
          )}

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_LEN}
            rows={2}
            placeholder="Post your reply"
            className="w-full resize-y rounded-theme border border-border bg-bg px-3 py-2 text-[15px] text-text placeholder:text-text-secondary"
          />

          {error && <p className="mt-1 text-sm text-danger">{error}</p>}

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={submit}
              disabled={!content.trim() || busy}
              className="flex items-center gap-2 rounded-button bg-accent px-4 py-1.5 text-sm font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97] disabled:opacity-50"
            >
              <Send size={15} />
              {busy ? "Posting…" : "Reply"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
