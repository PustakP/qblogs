import type { Metadata } from "next";
import "@/styles/themes.css";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import Footer from "@/components/Footer";
import { siteConfig } from "@/config/site";
import { DEFAULT_THEME, THEME_STORAGE_KEY, THEMES } from "@/lib/themes";

export const metadata: Metadata = {
  title: {
    default: siteConfig.siteName,
    template: `%s · ${siteConfig.siteName}`,
  },
  description: siteConfig.tagline,
};

/**
 * Pre-paint theme restore: reads the saved theme from localStorage and sets
 * data-theme on <html> before first paint, so there is no flash of the
 * default theme (FOUC).
 */
const themeInit = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});var valid=${JSON.stringify(THEMES.map((t) => t.id))};if(t&&valid.indexOf(t)!==-1){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {/*
          User overrides load LAST so anything can be restyled without touching
          source. Ship an (almost) empty public/custom.css; owners edit it.
        */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/custom.css" />
      </head>
      <body className="min-h-screen bg-bg font-sans text-text antialiased">
        <div className="mx-auto flex max-w-[900px] justify-center">
          <Sidebar />
          <main className="min-h-screen w-full max-w-column border-x border-border">
            <MobileNav />
            {children}
            <Footer />
          </main>
        </div>
      </body>
    </html>
  );
}
