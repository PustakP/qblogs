import Header from "@/components/Header";
import PostCard from "@/components/PostCard";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SetupNotice from "@/components/SetupNotice";
import { getServerSupabase } from "@/lib/supabase/server";
import { getPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

/** `/` — timeline feed: all posts, newest first, X-style single column. */
export default async function FeedPage() {
  const supabase = getServerSupabase();

  return (
    <>
      <Header title="Home" />
      {!supabase ? (
        <SetupNotice />
      ) : (
        <FeedBody />
      )}
    </>
  );
}

async function FeedBody() {
  const supabase = getServerSupabase();
  if (!supabase) return <SetupNotice />;
  const { posts, error } = await getPosts(supabase);

  if (error) {
    return (
      <ErrorState
        title="Could not load posts"
        detail={`${error} — if you just set this up, make sure supabase/schema.sql has been run in your Supabase SQL editor.`}
      />
    );
  }
  if (posts.length === 0) {
    return <EmptyState title="No posts yet" hint="When the owner posts, it shows up here." />;
  }
  return (
    <div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
