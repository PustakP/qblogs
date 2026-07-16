import Link from "next/link";

/** Friendly feed placeholder shown when Supabase env vars are not set yet. */
export default function SetupNotice() {
  return (
    <div className="border-b border-border p-6">
      <h2 className="mb-2 text-xl font-bold text-text">Almost there — connect Supabase</h2>
      <p className="mb-4 text-text-secondary">
        This qblogs instance has no database configured yet. If you are the
        owner, set the environment variables below and redeploy (or restart the
        dev server):
      </p>
      <ol className="mb-4 list-inside list-decimal space-y-1 text-sm text-text-secondary">
        <li>
          Create a free project at{" "}
          <a
            href="https://supabase.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            supabase.com
          </a>
        </li>
        <li>
          Run <code className="rounded bg-bg-secondary px-1">supabase/schema.sql</code> in
          the Supabase SQL editor
        </li>
        <li>
          Copy <code className="rounded bg-bg-secondary px-1">.env.example</code> to{" "}
          <code className="rounded bg-bg-secondary px-1">.env.local</code> and fill in{" "}
          <code className="rounded bg-bg-secondary px-1">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="rounded bg-bg-secondary px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
        </li>
        <li>Restart — then log in via the magic link to finish owner setup</li>
      </ol>
      <p className="text-sm text-text-secondary">
        Full guide: see <code className="rounded bg-bg-secondary px-1">README.md</code> ·{" "}
        <Link href="/about" className="text-accent hover:underline">
          About qblogs
        </Link>
      </p>
    </div>
  );
}
