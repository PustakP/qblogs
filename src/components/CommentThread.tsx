import CommentRow from "./CommentRow";
import EmptyState from "./EmptyState";
import type { Comment } from "@/lib/types";

/** Full comment thread under a post permalink. */
export default function CommentThread({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return <EmptyState title="No comments yet" hint="Be the first to reply." />;
  }
  return (
    <div>
      {comments.map((comment) => (
        <CommentRow key={comment.id} comment={comment} />
      ))}
    </div>
  );
}
