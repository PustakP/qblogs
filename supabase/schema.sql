-- ============================================================================
-- qblogs — database schema
--
-- SETUP
--   1. Create a Supabase project (https://supabase.com) — the free tier is fine.
--   2. Open the SQL editor in your Supabase dashboard and run this whole file.
--   3. Enable email auth: Authentication → Providers → Email (on by default).
--      Disable "Confirm email" only if you understand the implications; magic
--      links work either way.
--   4. Deploy the app, open /login, and log in once with YOUR email.
--   5. Find your user UUID: Authentication → Users → copy the "UID" of your
--      user (or run:  select id from auth.users; )
--   6. Replace every  <OWNER_UUID>  below with that UUID, then RE-RUN the
--      policy section (or the whole file — it is idempotent).
--   7. Put the same UUID in your env var NEXT_PUBLIC_OWNER_ID (UX gating for
--      the admin UI; the RLS policies here are the real enforcement).
--
-- Until you do step 6, NOBODY can write posts — which is safe, you just
-- can't post yet. All reads are public by design.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  content    text not null,
  image_url  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id           uuid primary key default gen_random_uuid(),
  post_id      uuid not null references public.posts(id) on delete cascade,
  visitor_id   text not null,             -- anonymous UUID from localStorage
  author_name  text,                      -- null → shown as "Anonymous"
  author_handle text,
  author_color text,
  content      text not null,
  created_at   timestamptz not null default now()
);

create table if not exists public.likes (
  post_id    uuid not null references public.posts(id) on delete cascade,
  visitor_id text not null,               -- anonymous UUID from localStorage
  created_at timestamptz not null default now(),
  primary key (post_id, visitor_id)       -- one like per visitor per post
);

create index if not exists comments_post_id_idx on public.comments(post_id);

-- Keep updated_at fresh on edits.
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_touch_updated_at on public.posts;
create trigger posts_touch_updated_at
  before update on public.posts
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.posts    enable row level security;
alter table public.comments enable row level security;
alter table public.likes    enable row level security;

-- posts: everyone can read; only the owner can write.
-- ⚠️  REPLACE <OWNER_UUID> WITH YOUR SUPABASE AUTH USER UUID (see SETUP above).
drop policy if exists "posts_select_all"  on public.posts;
drop policy if exists "posts_insert_owner" on public.posts;
drop policy if exists "posts_update_owner" on public.posts;
drop policy if exists "posts_delete_owner" on public.posts;

create policy "posts_select_all"
  on public.posts for select
  using (true);

create policy "posts_insert_owner"
  on public.posts for insert
  with check (auth.uid() = '<OWNER_UUID>'::uuid);

create policy "posts_update_owner"
  on public.posts for update
  using (auth.uid() = '<OWNER_UUID>'::uuid)
  with check (auth.uid() = '<OWNER_UUID>'::uuid);

create policy "posts_delete_owner"
  on public.posts for delete
  using (auth.uid() = '<OWNER_UUID>'::uuid);

-- comments: everyone can read; anyone (anon key) can insert; only the owner
-- can delete (moderation). Visitors edit nothing after posting.
drop policy if exists "comments_select_all"   on public.comments;
drop policy if exists "comments_insert_all"   on public.comments;
drop policy if exists "comments_delete_owner" on public.comments;

create policy "comments_select_all"
  on public.comments for select
  using (true);

create policy "comments_insert_all"
  on public.comments for insert
  with check (true);

create policy "comments_delete_owner"
  on public.comments for delete
  using (auth.uid() = '<OWNER_UUID>'::uuid);

-- likes: everyone can read; anyone can insert/delete (toggle by visitor_id).
-- Uniqueness is enforced by the primary key; toggle logic lives in the client.
drop policy if exists "likes_select_all" on public.likes;
drop policy if exists "likes_insert_all" on public.likes;
drop policy if exists "likes_delete_all" on public.likes;

create policy "likes_select_all"
  on public.likes for select
  using (true);

create policy "likes_insert_all"
  on public.likes for insert
  with check (true);

create policy "likes_delete_all"
  on public.likes for delete
  using (true);

-- ---------------------------------------------------------------------------
-- View: posts_with_counts — posts joined with like/comment counts,
-- newest first. All underlying data is world-readable by design.
-- ---------------------------------------------------------------------------

create or replace view public.posts_with_counts as
select
  p.id,
  p.content,
  p.image_url,
  p.created_at,
  p.updated_at,
  (select count(*) from public.likes    l where l.post_id = p.id) as like_count,
  (select count(*) from public.comments c where c.post_id = p.id) as comment_count
from public.posts p
order by p.created_at desc;

-- ---------------------------------------------------------------------------
-- Optional seed post (delete it from the admin UI later, or comment this out):
-- insert into public.posts (content) values ('Hello world — my qblogs is live!');
-- Note: inserting requires the owner policy above to point at YOUR uuid and
-- that you run the insert while authenticated, or run it here in the SQL
-- editor (the SQL editor runs as postgres and bypasses RLS).
-- ============================================================================
