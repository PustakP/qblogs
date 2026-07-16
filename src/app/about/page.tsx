import type { Metadata } from "next";
import Header from "@/components/Header";
import Linkify from "@/components/Linkify";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "About" };

/** `/about` — renders siteConfig.about. */
export default function AboutPage() {
  return (
    <>
      <Header title="About" />
      <div className="p-6">
        <h2 className="mb-1 text-2xl font-bold text-text">{siteConfig.siteName}</h2>
        <p className="mb-6 text-text-secondary">{siteConfig.tagline}</p>
        <Linkify text={siteConfig.about} className="leading-relaxed text-text" />
      </div>
    </>
  );
}
