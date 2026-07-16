import Link from "next/link";
import { siteConfig } from "@/config/site";

/** Bottom of the center column. /login is intentionally only linked here. */
export default function Footer() {
  return (
    <footer className="border-t border-border px-4 py-6 text-center text-xs text-text-secondary">
      <p className="mb-2">{siteConfig.tagline}</p>
      <nav className="flex items-center justify-center gap-4" aria-label="Footer">
        <Link href="/about" className="hover:underline">
          About
        </Link>
        <a href="/feed.xml" className="hover:underline">
          RSS
        </a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Source
        </a>
        <Link href="/login" className="hover:underline">
          Login
        </Link>
      </nav>
    </footer>
  );
}
