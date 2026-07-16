import Link from "next/link";
import { Home, Info } from "lucide-react";
import Logo from "./Logo";
import { siteConfig } from "@/config/site";

/** Mobile top bar (<1024px) — replaces the sidebar. */
export default function MobileNav() {
  return (
    <div className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-bg px-4 py-2 lg:hidden">
      <Link href="/" className="flex items-center gap-2 text-accent" aria-label={siteConfig.siteName}>
        <Logo size={26} />
        <span className="font-bold text-text">{siteConfig.siteName}</span>
      </Link>
      <nav className="flex items-center gap-1" aria-label="Primary">
        <Link
          href="/"
          aria-label="Home"
          className="rounded-button p-2 text-text transition-colors duration-150 hover:bg-bg-secondary"
        >
          <Home size={20} />
        </Link>
        <Link
          href="/about"
          aria-label="About"
          className="rounded-button p-2 text-text transition-colors duration-150 hover:bg-bg-secondary"
        >
          <Info size={20} />
        </Link>
      </nav>
    </div>
  );
}
