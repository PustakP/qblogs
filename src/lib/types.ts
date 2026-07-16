/** Shapes matching supabase/schema.sql. */

export interface Post {
  id: string;
  content: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PostWithCounts extends Post {
  like_count: number;
  comment_count: number;
}

export interface Comment {
  id: string;
  post_id: string;
  visitor_id: string;
  author_name: string | null;
  author_handle: string | null;
  author_color: string | null;
  content: string;
  created_at: string;
}

/** Local-only visitor profile stored in localStorage. Never leaves the browser
 *  except as display fields attached to the visitor's own comments. */
export interface VisitorProfile {
  name: string;
  handle: string;
  color: string;
}
