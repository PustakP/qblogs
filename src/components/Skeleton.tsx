/** Loading skeletons that mimic post cards. */
export function PostSkeleton() {
  return (
    <div className="flex animate-pulse gap-3 border-b border-border p-4">
      <div className="h-10 w-10 shrink-0 rounded-full bg-bg-secondary" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-1/3 rounded bg-bg-secondary" />
        <div className="h-3 w-full rounded bg-bg-secondary" />
        <div className="h-3 w-2/3 rounded bg-bg-secondary" />
        <div className="h-3 w-1/4 rounded bg-bg-secondary" />
      </div>
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div>
      <PostSkeleton />
      <PostSkeleton />
      <PostSkeleton />
      <PostSkeleton />
    </div>
  );
}
