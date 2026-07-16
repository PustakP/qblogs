import Link from "next/link";
import { Home, Info } from "lucide-react";
import Logo from "./Logo";
import Avatar from "./Avatar";
import ThemeSwitcher from "./ThemeSwitcher";
import { siteConfig } from "@/config/site";

/**
 * Left sidebar (≥1024px): logo, nav, theme switcher entry, owner identity.
 */
export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col justify-between py-4 pr-6 lg:flex">
      <div className="flex flex-col gap-1">
        <Link
          href="/"
          className="mb-2 flex items-center gap-3 self-start rounded-button px-3 py-2 text-accent transition-colors duration-150 hover:bg-bg-secondary"
        >
          <Logo size={30} />
          <span className="text-xl font-bold text-text">{siteConfig.siteName}</span>
        </Link>

        <nav className="flex flex-col" aria-label="Primary">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-button px-4 py-3 font-bold text-text transition-colors duration-150 hover:bg-bg-secondary"
          >
            <Home size={22} /> Home
          </Link>
          <Link
            href="/about"
            className="flex items-center gap-3 rounded-button px-4 py-3 font-bold text-text transition-colors duration-150 hover:bg-bg-secondary"
          >
            <Info size={22} /> About
          </Link>
          <ThemeSwitcher variant="row" />
        </nav>
      </div>

      <div className="flex items-center gap-3 px-3">
        <Avatar
          name={siteConfig.ownerName}
          src={siteConfig.ownerAvatar || null}
          color="#1d9bf0"
          size={40}
        />
        <div className="min-w-0">
          <p className="truncate font-bold text-text">{siteConfig.ownerName}</p>
          <p className="truncate text-sm text-text-secondary">
            @{siteConfig.ownerHandle}
          </p>
        </div>
      </div>
    </aside>
  );
}
