/**
 * Environment gate. The app must build and boot with NO env vars set (fresh
 * clone), so every Supabase access goes through here and callers handle null.
 */
export function getSupabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey || !/^https?:\/\//.test(url)) return null;
  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}

/**
 * UX gating only — the REAL enforcement of owner-only writes is the RLS
 * policy in supabase/schema.sql. This just decides whether to show admin UI.
 */
export const OWNER_ID = process.env.NEXT_PUBLIC_OWNER_ID ?? "";
