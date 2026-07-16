import type { SupabaseClient } from "@supabase/supabase-js";
import type { Comment, PostWithCounts } from "./types";

/** Data access helpers — all reads go through the posts_with_counts view or
 *  base tables with the anon key; RLS allows public SELECT by design. */

export async function getPosts(
  supabase: SupabaseClient
): Promise<{ posts: PostWithCounts[]; error: string | null }> {
  const { data, error } = await supabase
    .from("posts_with_counts")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return { posts: [], error: error.message };
  return { posts: (data ?? []) as PostWithCounts[], error: null };
}

export async function getPost(
  supabase: SupabaseClient,
  id: string
): Promise<{ post: PostWithCounts | null; error: string | null }> {
  const { data, error } = await supabase
    .from("posts_with_counts")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) return { post: null, error: error.message };
  return { post: (data as PostWithCounts | null) ?? null, error: null };
}

export async function getComments(
  supabase: SupabaseClient,
  postId: string
): Promise<{ comments: Comment[]; error: string | null }> {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) return { comments: [], error: error.message };
  return { comments: (data ?? []) as Comment[], error: null };
}
