"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

let client: SupabaseClient | null = null;

/**
 * Browser Supabase client (singleton). Session is stored in cookies via
 * @supabase/ssr so server route handlers (e.g. /auth/callback) can set it.
 * Returns null when env vars are missing — callers must handle that.
 */
export function getBrowserSupabase(): SupabaseClient | null {
  const env = getSupabaseEnv();
  if (!env) return null;
  if (!client) {
    client = createBrowserClient(env.url, env.anonKey);
  }
  return client;
}
