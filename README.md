# qblogs

**A self-hostable "personal Twitter".** Only you can post — anyone can like and comment, no account required.

qblogs is a single-author microblog you deploy on your own domain. Visitors get a lightweight, anonymous-but-personal experience: an optional local profile (display name + handle + avatar color) that lives only in their browser and is attached to their comments. Likes are anonymous, toggled by a per-browser visitor UUID.

Reference deployment: **https://blog.pustak.fun**

---

## Features

- **Timeline feed** (`/`) — all posts, newest first, X-style single column with a sticky top bar
- **Post permalinks** (`/post/[id]`) — full comment thread + anonymous comment composer
- **Anonymous likes** — one per browser per post, optimistic UI, animated heart
- **Anonymous comments** — optional visitor profile (name/handle/color), stored in localStorage only; "Anonymous" fallback
- **Owner admin** (`/admin`) — composer with auto-growing textarea, 280-char count ring, optional image URL, edit/delete posts, delete any comment (moderation)
- **Magic-link login** (`/login`) — passwordless, owner-only, linked only in the footer
- **RSS** (`/feed.xml`) — subscribe in any reader
- **Runtime themes** — `x-dark` (default) and `old-twitter` (2012-era), switched live from the header, persisted per visitor, zero rebuild. Plus `public/custom.css` for no-source-touch overrides
- **Plain-text posts** — line breaks preserved, URLs auto-linked
- **Relative timestamps** — "now", "5m", "3h", "2d", ticking live
- Accessible focus rings, `prefers-reduced-motion` support, loading skeletons, error states with retry

## Screenshots

**Timeline feed — `x-dark` (default theme)**

![Timeline feed in the x-dark theme](docs/screenshots/feed-x-dark.png)

**Timeline feed — `old-twitter` theme**

![Timeline feed in the old-twitter theme](docs/screenshots/feed-old-twitter.png)

**Post permalink with comment thread (`x-dark`)** — named visitors with avatar colors, "Anonymous" fallback, relative timestamps

![Post detail with comment thread in the x-dark theme](docs/screenshots/post-detail-x-dark.png)

**Mobile feed (`x-dark`, 390px)** — sidebar collapses to a top bar

![Mobile feed in the x-dark theme](docs/screenshots/feed-mobile-x-dark.png)

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** — themed entirely via CSS custom properties (`src/styles/themes.css`)
- **Supabase** — Postgres + Row Level Security + email magic-link auth (`@supabase/supabase-js`, `@supabase/ssr`)
- **lucide-react** icons · npm · Vercel-friendly (works anywhere Next.js runs)

## Quick start

You need: Node.js 18.17+ (or 20+), npm, and a free [Supabase](https://supabase.com) account.

### 1. Clone and install

```bash
git clone <your-fork-or-this-repo> qblogs
cd qblogs
npm install
```

### 2. Create the database

1. Create a new project at [supabase.com](https://supabase.com) (free tier is fine).
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it.
   This creates the `posts`, `comments`, `likes` tables, RLS policies, and the
   `posts_with_counts` view. Writes are locked to a placeholder `<OWNER_UUID>`
   for now — you'll fix that in step 6.

### 3. Enable email auth

In Supabase: **Authentication → Providers → Email** — enabled by default.
Magic links work out of the box. For production, also add your site URL under
**Authentication → URL Configuration** (Site URL + Redirect URLs, e.g.
`https://your-domain.com/auth/callback`).

### 4. Configure env vars

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
(Supabase dashboard → **Project Settings → API**). Leave `NEXT_PUBLIC_OWNER_ID`
empty for now.

### 5. Run locally, deploy, log in once

```bash
npm run dev   # http://localhost:3000
```

Deploy to Vercel (import repo → it auto-detects Next.js → add the same env
vars → deploy). Then open **`/login`** on the deployed site and sign in with
your email via the magic link.

### 6. Claim ownership

1. In Supabase: **Authentication → Users** → copy your user's **UID** (a UUID).
2. In `supabase/schema.sql`, replace **every** `<OWNER_UUID>` with that UUID
   and re-run the file (it's idempotent) — or just re-run the policy section.
3. Set `NEXT_PUBLIC_OWNER_ID` to the same UUID in `.env.local` **and** in your
   Vercel env vars, then redeploy.

You can now post from **`/admin`** on your live site.

> **Security note:** `NEXT_PUBLIC_OWNER_ID` is only UX gating (it hides/shows
> admin UI). The real enforcement is the RLS policy baked with your UUID —
> even if someone else learns the env value, they cannot write without being
> logged in as your auth user.

### 7. Custom domain

Vercel → your project → **Settings → Domains** → add your domain, follow the
DNS instructions. Then update `NEXT_PUBLIC_SITE_URL` to match (used for RSS
and share links) and add the domain to Supabase's redirect URLs (step 3).

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Your Supabase project URL (`https://xyz.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon/public key. Safe to expose — RLS protects all writes |
| `NEXT_PUBLIC_OWNER_ID` | ✅ (for admin) | Your Supabase Auth user UUID. Gates the `/admin` UI (RLS is the real enforcement) |
| `NEXT_PUBLIC_SITE_URL` | ➖ | Public site URL for RSS + share links. Default: `https://blog.pustak.fun` |

`.env.example` mirrors this table. The app **builds and boots with no env vars
set** — the feed shows a friendly "connect Supabase" notice instead of data.

> No service-role key is needed at runtime: all reads are public (by RLS
> design) and all writes go through the owner's browser session.

## Customization

### Site identity

Edit [`src/config/site.ts`](src/config/site.ts):

```ts
siteName: "qblogs",
ownerName: "Your Name",
ownerHandle: "yourhandle",
ownerAvatar: "",        // image URL, emoji, or "" → letter avatar
tagline: "...",
about: `...`,           // rendered on /about
```

### Switch themes

Click the **palette icon** in the top bar (or the "Theme" row in the sidebar).
The choice is saved in your browser (`localStorage: qblogs-theme`) and applied
before first paint — no flash of the wrong theme.

Built-in themes:

| id | Vibe |
|---|---|
| `x-dark` (default) | Modern X/Twitter "lights out" — true black, blue accent |
| `old-twitter` | 2012-era Twitter — light, sky-blue chrome, rounder, friendly |

### Add a new theme

1. Copy a `[data-theme="..."]` block in [`src/styles/themes.css`](src/styles/themes.css), rename it, change the values. Required variables: `--bg`, `--bg-secondary`, `--border`, `--text`, `--text-secondary`, `--accent`, `--accent-hover`, `--accent-contrast`, `--danger`, `--like`, `--card`, plus `--radius`, `--radius-button`, `--font-family`.
2. Add one line to the registry in [`src/lib/themes.ts`](src/lib/themes.ts):

```ts
{ id: "my-theme", label: "My Theme", swatch: "#ff6600" },
```

That's it — it appears in the switcher automatically.

### Custom CSS (no source edits)

Edit **`public/custom.css`** — it loads **last**, after every built-in style,
so you can override variables or any rule without touching the codebase
(and without merge conflicts when you pull updates). Examples are commented
in the file.

## How visitors work (no accounts)

- On first interaction, the browser generates a random **`visitor_id` UUID**,
  stored in `localStorage` (`qblogs-visitor-id`).
- **Likes** toggle a `(post_id, visitor_id)` row; the table's primary key
  enforces one-like-per-browser. The UI updates optimistically and rolls back
  on error.
- The optional **profile** (display name, handle, one of 8 avatar colors) is
  stored in `localStorage` (`qblogs-visitor-profile`) and sent as plain
  display fields on comments the visitor writes. Unset → "Anonymous".
- Nothing about a visitor is verified server-side; this is a deliberate,
  blog-scale trust model. Comments are world-insertable; the owner moderates.

### Upgrading to real accounts later

The schema already separates `visitor_id` (text) from display fields, so you
can: add Supabase Auth sign-up for visitors, swap `visitor_id` for
`auth.uid()`, tighten the `comments_insert_all` / `likes_*` policies to
`authenticated` role, and keep existing rows intact.

## Moderation guide

- **Delete any comment:** `/admin` → "Moderate comments" under a post → trash
  icon. (Also available inline on any post page when logged in as owner.)
- **Edit/delete posts:** `/admin` → pencil/trash on each post (trash also
  appears on your posts in the public feed when you're logged in).
- RLS guarantees only your auth user can perform these actions.

## Project structure

```
qblogs/
├── design/                    # design document (source of truth)
├── public/
│   ├── logo.svg               # "q" speech-bubble mark (currentColor)
│   └── custom.css             # user overrides — loaded LAST
├── supabase/
│   └── schema.sql             # tables, RLS, posts_with_counts view (+ setup guide)
├── src/
│   ├── app/
│   │   ├── layout.tsx         # shell: sidebar + center column, pre-paint theme script
│   │   ├── page.tsx           # / — timeline feed
│   │   ├── loading.tsx        # feed skeletons
│   │   ├── not-found.tsx
│   │   ├── icon.svg           # favicon
│   │   ├── globals.css        # base styles, like animation, focus rings
│   │   ├── about/page.tsx     # /about — renders siteConfig.about
│   │   ├── login/page.tsx     # /login — magic link (owner)
│   │   ├── admin/page.tsx     # /admin — composer, edit/delete, moderation
│   │   ├── post/[id]/page.tsx # /post/:id — permalink + comments
│   │   ├── feed.xml/route.ts  # RSS 2.0 route handler
│   │   └── auth/callback/route.ts # magic-link code exchange → /admin
│   ├── components/
│   │   ├── Avatar.tsx  CommentComposer.tsx  CommentRow.tsx  CommentThread.tsx
│   │   ├── Composer.tsx  EmptyState.tsx  ErrorState.tsx  Footer.tsx
│   │   ├── Header.tsx  LikeButton.tsx  Linkify.tsx  Logo.tsx  MobileNav.tsx
│   │   ├── PostCard.tsx  ProfilePopover.tsx  RelativeTime.tsx  SetupNotice.tsx
│   │   ├── ShareButton.tsx  Sidebar.tsx  Skeleton.tsx  ThemeSwitcher.tsx
│   ├── config/site.ts         # site identity (edit me first)
│   ├── lib/
│   │   ├── themes.ts          # theme registry
│   │   ├── types.ts           # Post / Comment / VisitorProfile
│   │   ├── time.ts            # relative timestamps
│   │   ├── visitor.ts         # visitor_id + local profile (localStorage)
│   │   ├── useOwner.ts        # session + owner-check hook
│   │   ├── posts.ts           # data access helpers
│   │   └── supabase/          # env gate + browser/server clients
│   └── styles/themes.css      # all themes as CSS custom properties
├── .env.example               # copy to .env.local
├── LICENSE                    # MIT
└── README.md
```

## Scripts

```bash
npm run dev     # dev server
npm run build   # production build (typecheck + lint)
npm run start   # serve the production build
npm run lint    # eslint
```

## Roadmap

- [ ] **Server-side visitor accounts** — optional Supabase Auth sign-up to replace localStorage identity (see "Upgrading to real accounts later")
- [ ] **Image uploads to Supabase Storage** — replace the image-URL field with direct uploads (bucket + RLS policies)
- [ ] **Notifications** — email the owner on new comments (Supabase webhook or edge function)
- [ ] Post pinning
- [ ] Full-text search

## License

[MIT](LICENSE) — clone it, ship it, make it yours.
