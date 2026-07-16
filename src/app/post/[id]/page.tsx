import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import PostCard from "@/components/PostCard";
import CommentThread from "@/components/CommentThread";
import CommentComposer from "@/components/CommentComposer";
import ErrorState from "@/components/ErrorState";
import SetupNotice from "@/components/SetupNotice";
import { getServerSupabase } from "@/lib/supabase/server";
import { getComments, getPost } from "@/lib/posts";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = getServerSupabase();
  if (!supabase) return { title: "Post" };
  const { post } = await getPost(supabase, params.id);
  if (!post) return { title: "Post not found" };
  const title = post.content.length > 60 ? `${post.content.slice(0, 60)}…` : post.content;
  return { title, description: post.content.slice(0, 160) };
}

/** `/post/[id]` — permalink + full comment thread + comment composer. */
export default async function PostPage({ params }: Props) {
  const supabase = getServerSupabase();

  if (!supabase) {
    return (
      <>
        <Header title="Post" />
        <SetupNotice />
      </>
    );
  }

  const { post, error } = await getPost(supabase, params.id);
  if (error) {
    return (
      <>
        <Header title="Post" />
        <ErrorState title="Could not load post" detail={error} />
      </>
    );
  }
  if (!post) notFound();

  const { comments } = await getComments(supabase, post.id);

  return (
    <>
      <Header title="Post" />
      <PostCard post={post} detail />
      <CommentComposer postId={post.id} />
      <CommentThread comments={comments} />
    </>
  );
}
