# qblogs — Design Document

## Concept

**qblogs** is a self-hostable "personal Twitter" — a single-author microblog where
only the site owner can post, but any visitor can like and comment **without an
account**. Visitors may optionally set a lightweight local profile (display name +
color) that is attached to their comments.

It is distributed as a reusable open-source project: anyone can clone it, plug in
their own Supabase project, set a few env vars, and deploy (e.g. Vercel) to their
own domain. The reference deployment is `https://blog.pustak.fun`.

## Stack (fixed, do not change)

- **Next.js 14** (App Router) + **TypeScript** — SSR/SSG, easy Vercel deploy.
- **Tailwind CSS** — all theming done via CSS custom properties so themes are
  swappable at runtime without a rebuild.
- **Supabase** — Postgres database, Row Level Security, and email magic-link auth
  (owner login only). Use `@supabase/supabase-js` and `@supabase/ssr`.
- **lucide-react** for icons. No other UI kit.
- Package manager: **npm**.

## Product rules

1. Only the owner can create/edit/delete posts. Owner = the Supabase Auth user
   whose UUID is baked into the RLS policy (placeholder in schema.sql, replaced by
   the person setting the project up — documented in README).
2. Visitors need no account. A `visitor_id` (UUID generated once, stored in
   localStorage) identifies them for like toggling and comment authorship display.
3. Visitor "profile" is optional and **local-only**: display name + handle + one
   of 8 avatar colors, saved in localStorage, sent along with each comment. If
   unset, comments show as "Anonymous" with a neutral avatar. Editable anytime
   from a small profile popover in the header. README documents how to extend to
   real accounts later.
4. Owner can delete any comment (moderation).

## Data model (supabase/schema.sql)

- `posts`: `id uuid pk default gen_random_uuid()`, `content text not null`,
  `image_url text`, `created_at timestamptz default now()`, `updated_at`.
- `comments`: `id uuid pk`, `post_id uuid references posts on delete cascade`,
  `visitor_id text not null`, `author_name text`, `author_handle text`,
  `author_color text`, `content text not null`, `created_at`.
- `likes`: `post_id uuid references posts on delete cascade`,
  `visitor_id text not null`, `created_at`, **pk(post_id, visitor_id)**.

RLS enabled on all three:
- `posts`: SELECT for everyone; INSERT/UPDATE/DELETE only where
  `auth.uid() = '<OWNER_UUID>'::uuid` (placeholder, documented).
- `comments`: SELECT for everyone; INSERT for everyone (anon key);
  DELETE for owner (moderation) or matching `visitor_id` via a header claim —
  keep it simple: DELETE only for owner.
- `likes`: SELECT for everyone; INSERT/DELETE for everyone (toggle by
  visitor_id, enforced client-side + unique pk).

Provide `post_stats` view (post_id, like_count, comment_count) or compute counts
with `select count` via Supabase embedded resources. Prefer a Postgres view
`posts_with_counts` joining posts with like/comment counts, ordered by
created_at desc. Include seed comment in schema.sql showing where to paste the
owner UUID after first login.

## Routes

| Route | Purpose |
|---|---|
| `/` | Timeline feed: all posts, newest first, X-style single column. |
| `/post/[id]` | Single post permalink + full comment thread + comment composer. |
| `/login` | Owner magic-link login (email input, "check your inbox" state). Hidden from nav for visitors; linked only in footer. |
| `/admin` | Owner-only: composer (new post), list of own posts with edit/delete, per-post comment moderation (delete). Redirects to /login if not owner. |
| `/feed.xml` | RSS feed of posts (route handler). |
| `/about` | Simple static page rendering `siteConfig.about` markdown-ish text. |

## Layout

Classic Twitter three-zone shell, but simplified:
- **Left sidebar** (≥1024px): logo "qblogs", nav (Home, About, Theme switcher
  entry), owner avatar/name from siteConfig. Collapses to a top bar on mobile.
- **Center column**: max-width 600px, border-x, the timeline. Sticky top bar with
  page title and theme switcher button.
- No right sidebar (keep it personal-blog simple).

## Themes (the core customization feature)

Theming is done entirely with CSS custom properties set on `:root` via
`[data-theme="..."]` selectors in `src/styles/themes.css`. Tailwind utilities map
to these variables (configure tailwind theme colors as `var(--bg)` etc.).

Required variables per theme: `--bg`, `--bg-secondary` (hover/sticky bar),
`--border`, `--text`, `--text-secondary`, `--accent`, `--accent-hover`,
`--accent-contrast` (text on accent buttons), `--danger`, `--like` (heart red/pink),
`--card` (elevated surface), `--font-family` optional override.

### Theme 1 — `x-dark` (DEFAULT)
Modern X/Twitter dark (lights-out):
- `--bg: #000000`, `--bg-secondary: #16181c`, `--border: #2f3336`,
  `--text: #e7e9ea`, `--text-secondary: #71767b`, `--accent: #1d9bf0`,
  `--accent-hover: #1a8cd8`, `--accent-contrast: #ffffff`, `--like: #f91880`,
  `--danger: #f4212e`, `--card: #16181c`.

### Theme 2 — `old-twitter`
2012-era Twitter: light, sky-blue chrome, rounder, friendly:
- `--bg: #c0deed` page background with white content column feel:
  `--bg` = `#e8f4f8` (page), `--card` = `#ffffff`, `--border: #b8d4e0`,
  `--text: #333333`, `--text-secondary: #7a8b99`, `--accent: #1da1f2` → use
  classic `#0084b4` for links/accent, `--accent-hover: #006e99`,
  `--accent-contrast: #ffffff`, `--like: #e0245e`, `--danger: #dd2e44`,
  `--bg-secondary: #f5f8fa`. Slightly rounded corners (8px) vs x-dark's 15px
  pill buttons — expose `--radius` and `--radius-button` per theme.

### Custom themes
- Theme list is a registry in `src/lib/themes.ts`:
  `{ id, label }[]`. Adding a theme = add a `[data-theme="my-id"]` block in
  `themes.css` + one line in the registry.
- ALSO support a `public/custom.css` file loaded last, so users can override
  anything without touching source. Documented in README ("Custom CSS" section).
- Theme choice persisted in localStorage (`qblogs-theme`), applied before paint
  via a small inline script in `app/layout.tsx` to avoid FOUC.
- Theme switcher: dropdown/popover in the sticky top bar listing registry themes
  with a small color-dot preview.

## Components

- `PostCard` — avatar (owner's), display name, handle, relative timestamp
  ("3h"), content (plain text, auto-link URLs, preserve line breaks), optional
  image, action row: comment (speech bubble + count), like (heart, fills +
  animates scale 1→1.3→1 on like, count), share (copy link), and for owner:
  edit/delete. Whole card clicks through to `/post/[id]` (actions stopPropagation).
- `Composer` (admin) — textarea auto-grow, char count ring (280 soft cap, warn
  color, hard cap 2000), optional image URL field, Post button (disabled when
  empty).
- `CommentThread` + `CommentComposer` — under post detail. Comment composer:
  content textarea; if visitor has no local profile, show inline optional
  "Name (optional)" field; show "commenting as <name>" chip when set.
- `Avatar` — colored circle with initial letter; owner avatar configurable via
  siteConfig (image URL or letter).
- `ThemeSwitcher`, `ProfilePopover` (visitor local profile editor),
  `Header`/`Sidebar`, `RelativeTime` (client component),
  `EmptyState`, `Skeleton` loading states, `ErrorState` with retry.
- `siteConfig` in `src/config/site.ts`: siteName ("qblogs"), ownerName,
  ownerHandle, ownerAvatar (emoji/letter/URL), tagline, about, siteUrl
  (default `https://blog.pustak.fun`, overridable by env `NEXT_PUBLIC_SITE_URL`).

## Interaction language

- Hover on posts: `background-color: var(--bg-secondary)` transition 150ms.
- Like animation: transform scale keyframe, 200ms ease-out; heart fills with
  `--like`.
- Buttons: pill (`border-radius: var(--radius-button)`), accent bg, hover
  `--accent-hover`, active scale 0.97.
- Focus-visible: 2px outline `var(--accent)` offset 2px.
- Timestamps tick every 30s. Optimistic UI for likes and comment posting with
  rollback on error.
- Reduced motion: respect `prefers-reduced-motion` for like animation.

## Env / config

`.env.example`:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # only if needed for RSS/admin counts; otherwise omit
NEXT_PUBLIC_SITE_URL=https://blog.pustak.fun
```
README: full setup guide — create Supabase project, run schema.sql in SQL editor,
enable email auth, log in once, copy your user UUID into schema policy, re-run,
deploy to Vercel, add custom domain. Also: changing themes, adding themes,
custom.css, changing site identity in site.ts.

## Assets

- `public/logo.svg` — simple "q" speech-bubble mark, single-color (currentColor).
- `public/favicon.ico` (or icon.svg in app dir).
- Icons: lucide-react (Home, Info, Sun/Palette, Heart, MessageCircle, Share,
  Trash2, Pencil, LogOut, Send, User).
- No bitmap images required.

## Non-goals

- No retweets/reposts, no DMs, no notifications, no follows.
- No server-side visitor accounts (documented as an extension path).
- No rich-text editor (plain text + auto-link only).
