"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Mail } from "lucide-react";
import Header from "@/components/Header";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { useOwner } from "@/lib/useOwner";
import { OWNER_ID } from "@/lib/supabase/env";

/**
 * `/login` — owner-only magic-link login. Deliberately linked only from the
 * footer. Visitors never need this page.
 */
export default function LoginPage() {
  const router = useRouter();
  const { loading, session, isOwner } = useOwner();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = getBrowserSupabase();

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !email.trim() || busy) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setBusy(false);
    if (err) setError(err.message);
    else setSent(true);
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <>
      <Header title="Login" />
      <div className="mx-auto max-w-sm p-6">
        {!supabase ? (
          <p className="text-text-secondary">
            Supabase is not configured yet. Set{" "}
            <code className="rounded bg-bg-secondary px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="rounded bg-bg-secondary px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            first.
          </p>
        ) : loading ? (
          <p className="text-text-secondary">Loading…</p>
        ) : session ? (
          <div className="space-y-4">
            <p className="text-text">
              Logged in as{" "}
              <span className="font-bold">{session.user.email}</span>
              {isOwner ? (
                " — you are the owner."
              ) : (
                <span className="block mt-1 text-sm text-danger">
                  This account is not the configured owner
                  {OWNER_ID ? "" : " (NEXT_PUBLIC_OWNER_ID is not set)"}. Set
                  NEXT_PUBLIC_OWNER_ID to your user UUID.
                </span>
              )}
            </p>
            {isOwner && (
              <button
                type="button"
                onClick={() => router.push("/admin")}
                className="w-full rounded-button bg-accent px-4 py-2 font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97]"
              >
                Go to admin
              </button>
            )}
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center justify-center gap-2 rounded-button border border-border px-4 py-2 font-bold text-text transition-colors duration-150 hover:bg-bg-secondary"
            >
              <LogOut size={16} /> Sign out
            </button>
          </div>
        ) : sent ? (
          <div className="space-y-2 text-center">
            <Mail size={32} className="mx-auto text-accent" />
            <h2 className="text-xl font-bold text-text">Check your inbox</h2>
            <p className="text-sm text-text-secondary">
              We sent a magic link to <span className="font-bold text-text">{email}</span>.
              Click it to log in.
            </p>
          </div>
        ) : (
          <form onSubmit={sendLink} className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-text">Owner login</h2>
              <p className="mt-1 text-sm text-text-secondary">
                qblogs uses passwordless email magic links. Only the site owner
                needs to log in.
              </p>
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-theme border border-border bg-bg px-3 py-2 text-text placeholder:text-text-secondary"
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-button bg-accent px-4 py-2 font-bold text-accent-contrast transition-all duration-150 hover:bg-accent-hover active:scale-[0.97] disabled:opacity-50"
            >
              {busy ? "Sending…" : "Send magic link"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
