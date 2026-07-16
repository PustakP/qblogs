/**
 * Site identity. This is the FIRST file a new owner should edit after cloning.
 * siteUrl is used for RSS links and share-copy; override with NEXT_PUBLIC_SITE_URL.
 */
export const siteConfig = {
  siteName: "qblogs",
  ownerName: "q",
  ownerHandle: "qblogs",
  /** Image URL, emoji, or a single letter. Empty string falls back to first letter of ownerName. */
  ownerAvatar: "",
  tagline: "A self-hostable personal microblog. One voice, open replies.",
  about: `qblogs is a self-hostable "personal Twitter".

Only the site owner can post, but anyone can like and comment — no account needed. Set an optional local profile (name + color) to sign your comments; it never leaves your browser.

This site is open source: clone it, plug in your own Supabase project, and deploy your own.`,
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://blog.pustak.fun"
  ).replace(/\/$/, ""),
} as const;

export type SiteConfig = typeof siteConfig;
