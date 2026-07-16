import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Server-side Supabase client for PUBLIC reads (feed, post pages, RSS).
 * Uses the anon key — all reads are allowed by RLS for everyone, and no
 * session is needed. Writes from the server are never performed; owner
 * writes happen in the browser with the owner's magic-link session, so no
 * service-role key is required at runtime.
 *
 * Returns null when env vars are missing so pages can render a friendly
 * setup notice instead of crashing (important for fresh clones / CI builds).
 */
export function getServerSupabase(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  return createClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
